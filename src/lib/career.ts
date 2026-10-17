import { z } from "zod/v4";
import { prisma } from "@/lib/prisma";
import { aiEnabled, askClaude, redactForAI } from "@/lib/ai";
import { growthScore } from "@/lib/growth";
import { applyAvoid } from "@/lib/avoid";
import { CAREER_SKILLS, SKILL_BLURBS, parseSkillTags, toCareerSkill, type CareerSkill } from "@/lib/skills";
import type { StudentContext } from "@/lib/recommend";
import { stripDemoMarker } from "@/lib/utils";

/**
 * Feature 6: career path planner. This is retrieval: the AI works from our database
 * instead of from memory, so it can't invent an opportunity.
 *   1. The student types a goal ("I want to be a nurse").
 *   2. The AI picks 3 target skills from our 8.
 *   3. Our code finds the real listings with the highest growth score for those skills.
 *   4. The AI writes a 3-step plan using ONLY the listings our code gave it.
 *   5. Our code checks every listing in the plan exists in that set. If one doesn't,
 *      the whole plan is thrown away and our code writes a plain plan instead.
 */

export type PlanStep = { title: string; detail: string; opportunity: { id: string; title: string; organization: string; city: string | null } };
export type CareerPlan = {
  goal: string;
  skills: CareerSkill[];
  why: string;
  steps: PlanStep[];
  source: "ai" | "rules";
  discardedAiPlan?: boolean;
};

const CAREER_WORDS: [string[], CareerSkill[]][] = [
  [["nurse", "doctor", "medic", "medical", "physician", "pharmac", "dentist", "paramedic", "emt", "health"], ["Communication", "Professionalism", "Teamwork"]],
  [["teach", "tutor", "professor", "educat", "coach"], ["Communication", "Leadership", "Equity & inclusion"]],
  [["engineer", "programmer", "software", "developer", "coder", "computer", "data", "it "], ["Technology", "Critical thinking", "Teamwork"]],
  [["vet", "zoo", "animal"], ["Professionalism", "Critical thinking", "Communication"]],
  [["lawyer", "attorney", "judge", "politic", "law"], ["Critical thinking", "Communication", "Professionalism"]],
  [["business", "entrepreneur", "manager", "ceo", "marketing", "sales", "finance"], ["Leadership", "Communication", "Critical thinking"]],
  [["social work", "counsel", "therap", "psycholog"], ["Equity & inclusion", "Communication", "Professionalism"]],
  [["artist", "design", "architect", "music", "writer", "film", "photograph"], ["Technology", "Career & self-development", "Communication"]],
  [["police", "firefight", "military", "army", "navy", "marine"], ["Teamwork", "Professionalism", "Leadership"]],
  [["scien", "research", "biolog", "chemist", "physic", "lab"], ["Critical thinking", "Technology", "Communication"]],
];

export function keywordCareerSkills(goal: string): CareerSkill[] {
  const g = ` ${goal.toLowerCase()} `;
  return CAREER_WORDS.find(([words]) => words.some((w) => g.includes(w)))?.[1] ?? ["Communication", "Teamwork", "Professionalism"];
}

/** Exactly 3 different skills from the list, topped up from the keyword map if needed. */
function threeSkills(picked: string[], goal: string): CareerSkill[] {
  const out: CareerSkill[] = [];
  for (const s of [...picked, ...keywordCareerSkills(goal), ...CAREER_SKILLS]) {
    const k = toCareerSkill(s);
    if (k && !out.includes(k)) out.push(k);
    if (out.length === 3) break;
  }
  return out;
}

const SkillPick = z.object({
  skills: z.array(z.enum(CAREER_SKILLS)).describe("The 3 skills from the list that matter most for this career"),
  why: z.string().describe("One sentence, to the student, on why these 3 skills matter for this career"),
});

const PlanSchema = z.object({
  steps: z
    .array(
      z.object({
        title: z.string().describe("Short step title, like 'Step 1: Start with patient-facing work'"),
        detail: z.string().describe("1-2 sentences: what to do and which skill it builds"),
        opportunityId: z.string().describe("The id of ONE listing from the list given, copied exactly"),
      })
    )
    .describe("Exactly 3 steps, in a sensible order, each using a different listing"),
});

export async function planCareer(goalRaw: string, ctx: StudentContext): Promise<CareerPlan> {
  const goal = goalRaw.trim().slice(0, 200);
  const safeGoal = redactForAI(goal);

  // Step 2: the AI picks 3 target skills from our 8
  let skills: CareerSkill[] = [];
  let why = "";
  let source: "ai" | "rules" = "rules";
  if (aiEnabled()) {
    try {
      const out = await askClaude(
        SkillPick,
        "A high-school student told you a career goal. Pick the 3 career-readiness skills that matter most for it.\n" +
          CAREER_SKILLS.map((s) => `- ${s}: ${SKILL_BLURBS[s]}`).join("\n"),
        safeGoal,
        { maxTokens: 1500 }
      );
      skills = threeSkills(out.skills, goal);
      why = out.why;
      source = "ai";
    } catch (err) {
      console.error("AI career skills failed, using keyword map:", err);
    }
  }
  if (!skills.length) {
    skills = threeSkills([], goal);
    why = `${skills.join(", ")} are skills people in this kind of work use every day.`;
  }

  // Step 3: our code ranks the real listings by growth for those skills (avoid rules still apply)
  const listings = await prisma.volunteerOpportunity.findMany({
    where: { status: "OPEN" },
    include: { organization: { select: { name: true } }, categories: { include: { category: true } } },
  });
  const age = ctx.profile.age;
  const ranked = listings
    .filter((l) => !applyAvoid(ctx.avoid, l))
    .filter((l) => age == null || ((l.minAge == null || age >= l.minAge) && (l.maxAge == null || age <= l.maxAge)))
    .map((l) => ({ l, tags: parseSkillTags(l.skillTags) }))
    .map(({ l, tags }) => ({ l, tags, g: growthScore(tags, skills, ctx.skillHours), hits: tags.filter((t) => skills.includes(t.skill)) }))
    .filter((x) => x.hits.length > 0)
    .sort((a, b) => b.g - a.g || b.hits.length - a.hits.length);

  // A good path covers all 3 skills in different places, not three of the same kind of job.
  // Pick greedily: prefer listings that add a skill not covered yet, one per organization,
  // and at most two per cause.
  const candidates: typeof ranked = [];
  const covered = new Set<string>();
  const perCause = new Map<string, number>();
  const causeOf = (x: (typeof ranked)[number]) => x.l.categories[0]?.category.name ?? "";
  const fits = (x: (typeof ranked)[number]) =>
    !candidates.some((c) => c.l.organizationId === x.l.organizationId) && (perCause.get(causeOf(x)) ?? 0) < 2;
  const take = (x: (typeof ranked)[number]) => {
    candidates.push(x);
    x.hits.forEach((h) => covered.add(h.skill));
    perCause.set(causeOf(x), (perCause.get(causeOf(x)) ?? 0) + 1);
  };
  for (const x of ranked) if (candidates.length < 6 && fits(x) && x.hits.some((h) => !covered.has(h.skill))) take(x);
  for (const x of ranked) if (candidates.length < 6 && !candidates.includes(x) && fits(x)) take(x);

  const info = (l: (typeof candidates)[number]["l"]) => ({ id: l.id, title: l.title, organization: l.organization.name, city: l.city });
  const fallbackSteps = (): PlanStep[] =>
    candidates.slice(0, 3).map((c, i) => ({
      title: `Step ${i + 1}: ${c.l.title}`,
      detail: `Builds ${c.hits.map((h) => h.skill).join(" and ")} at ${c.l.organization.name}.`,
      opportunity: info(c.l),
    }));

  if (candidates.length < 3) {
    return { goal, skills, why, steps: fallbackSteps(), source };
  }

  // Step 4: the AI writes the plan, but may use only these listings
  if (source === "ai") {
    try {
      const list = candidates
        .map((c) => `[${c.l.id}] ${c.l.title} at ${c.l.organization.name}. Builds: ${c.tags.map((t) => `${t.skill} (${t.level})`).join(", ")}. ${(stripDemoMarker(c.l.description) ?? "").replace(/Source \(public\):\s*\S+/gi, "").slice(0, 200)}`)
        .join("\n");
      const out = await askClaude(
        PlanSchema,
        "Write a 3-step volunteering plan that helps a high-school student build skills for their career goal. " +
          "You may ONLY use listings from the list below, by their exact id. Do not mention any other organization or opportunity.",
        `Career goal: ${safeGoal}\nTarget skills: ${skills.join(", ")}\n\nListings:\n${list}`,
        { maxTokens: 3000 }
      );
      // Step 5: every listing in the plan must be one we gave it, or the plan is thrown away
      const allowed = new Map(candidates.map((c) => [c.l.id, c.l]));
      const ids = out.steps.map((s) => s.opportunityId.trim());
      const valid = out.steps.length === 3 && ids.every((id) => allowed.has(id)) && new Set(ids).size === 3;
      if (valid) {
        return {
          goal,
          skills,
          why,
          source: "ai",
          steps: out.steps.map((s) => ({ title: s.title, detail: s.detail, opportunity: info(allowed.get(s.opportunityId.trim())!) })),
        };
      }
      console.warn("Career plan referenced a listing outside the given set; discarded.", ids);
      return { goal, skills, why, steps: fallbackSteps(), source: "rules", discardedAiPlan: true };
    } catch (err) {
      console.error("AI career plan failed, using our own plan:", err);
    }
  }
  return { goal, skills, why, steps: fallbackSteps(), source };
}
