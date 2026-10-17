import { z } from "zod/v4";
import { aiEnabled, askClaude, quoteIsInText, redactForAI } from "@/lib/ai";
import { CAREER_SKILLS, SKILL_BLURBS, isCareerSkill, type CareerSkill } from "@/lib/skills";

/**
 * Feature 5: reflections that become skill evidence.
 * A student writes a few sentences after a shift. The AI picks out which career skills they
 * actually used and quotes the sentence that proves it. Our code keeps only quotes that
 * really appear in what the student wrote (same guard as the listing tagger), so
 * "12 hours at the food pantry" becomes "practiced Leadership: 'I showed two new volunteers
 * how to sort cans.'"
 */

export type Evidence = { skill: CareerSkill; quote: string };

export function parseEvidence(raw: string | null | undefined): Evidence[] {
  try {
    const v = JSON.parse(raw || "[]");
    return Array.isArray(v) ? v.filter((e) => isCareerSkill(e?.skill) && typeof e?.quote === "string") : [];
  } catch {
    return [];
  }
}

const EvidenceSchema = z.object({
  evidence: z.array(
    z.object({
      skill: z.enum(CAREER_SKILLS),
      quote: z.string().describe("The student's own sentence (or part of it) that shows the skill, copied exactly"),
    })
  ),
});

export const REFLECTION_SYSTEM =
  "A high-school student wrote a short reflection after volunteering. Find which career-readiness skills they actually used. " +
  "Only count things they say they did, not things they hope to do. For each skill, copy the exact words from the reflection that prove it. " +
  "Use only these skills:\n" +
  CAREER_SKILLS.map((s) => `- ${s}: ${SKILL_BLURBS[s]}`).join("\n") +
  "\nPersonal details were removed for privacy; ignore placeholders like [phone].";

/** Keeps only skills on the list whose quote is really in the text; one quote per skill. */
export function validateEvidence(raw: { skill: string; quote: string }[], text: string): Evidence[] {
  const out = new Map<CareerSkill, Evidence>();
  for (const e of raw) {
    if (!isCareerSkill(e.skill) || out.has(e.skill)) continue;
    if (!quoteIsInText(e.quote, text)) continue;
    out.set(e.skill, { skill: e.skill, quote: e.quote.trim() });
  }
  return Array.from(out.values());
}

export async function extractEvidence(text: string): Promise<{ evidence: Evidence[]; source: "ai" | "keywords" }> {
  if (aiEnabled()) {
    try {
      // The quote check runs against the same redacted text the model saw
      const safe = redactForAI(text);
      const out = await askClaude(EvidenceSchema, REFLECTION_SYSTEM, safe, { maxTokens: 2000 });
      return { evidence: validateEvidence(out.evidence, safe), source: "ai" };
    } catch (err) {
      console.error("AI reflection evidence failed, using keyword rules:", err);
    }
  }
  return { evidence: keywordEvidence(text), source: "keywords" };
}

// First-person things students write after a shift, for the no-key fallback.
const DID_WORDS: Record<CareerSkill, string[]> = {
  Leadership: ["showed", "taught", "trained", "led ", "in charge", "organized", "coached", "mentored"],
  Communication: ["talked", "explained", "asked", "listened", "greeted", "answered", "told", "spoke", "conversation"],
  Teamwork: ["together", "team", "helped", "with the other", "with other volunteers", "partner"],
  "Critical thinking": ["figured out", "problem", "solved", "decided", "realized", "came up with"],
  Professionalism: ["on time", "responsib", "reliable", "showed up", "stayed late", "followed the rules"],
  Technology: ["computer", "spreadsheet", "app", "website", "tablet", "online", "database"],
  "Equity & inclusion": ["different backgrounds", "spanish", "translated", "wheelchair", "disab", "respect", "included"],
  "Career & self-development": ["learned", "i want to", "i realized i", "career", "future", "grew", "goal"],
};

export function keywordEvidence(text: string): Evidence[] {
  const sentences = text.split(/(?<=[.!?])\s+/).map((s) => s.trim()).filter(Boolean);
  const out: Evidence[] = [];
  for (const skill of CAREER_SKILLS) {
    const hit = sentences.find((s) => DID_WORDS[skill].some((w) => ` ${s.toLowerCase()} `.includes(w)));
    if (hit) out.push({ skill, quote: hit });
  }
  return out;
}
