import { z } from "zod/v4";
import { prisma } from "@/lib/prisma";
import { aiEnabled, askClaude, mapLimit, quoteIsInText } from "@/lib/ai";
import { CAREER_SKILLS, SKILL_BLURBS, isCareerSkill, type CareerSkill, type SkillTag } from "@/lib/skills";
import { stripDemoMarker } from "@/lib/utils";

/**
 * Feature 1: AI skill tags for every listing.
 *
 * Pipeline: listing text → Claude reads it with the fixed 8-skill list and a required JSON
 * shape → our code keeps only skills on the list whose evidence quote really appears in
 * the listing (hallucination guard) → saved on the listing → used by the growth formula.
 * keywordTags() is the simple baseline the AI is measured against (scripts/eval-tagger.ts).
 */

export type Setting = "indoor" | "outdoor" | "both" | "unknown";
export type TagResult = { tags: SkillTag[]; setting: Setting; source: "ai" | "keywords" };

type ListingText = { title: string; description: string; requirements?: string | null };

/** The text both taggers read: title, description and requirements, minus import bookkeeping. */
export function listingText(l: ListingText): string {
  const clean = (t: string | null | undefined) =>
    (stripDemoMarker(t) ?? "")
      .replace(/Source \(public\):\s*\S+/gi, "")
      .replace(/\s+\n/g, "\n")
      .trim();
  return [l.title, clean(l.description), clean(l.requirements)].filter(Boolean).join("\n");
}

// ─── Baseline: keyword rules ────────────────────────────────────────────────

// Each entry matches at the start of a word ("tutor" matches "tutoring", "app" does not match "apply").
const SKILL_WORDS: Record<CareerSkill, string[]> = {
  Communication: ["greet", "answer questions", "talk", "speak", "tours?\\b", "guided?\\b", "guides\\b", "explain", "read to", "phone", "welcom", "shoppers", "visitor", "guests", "patrons", "translat", "present", "customer"],
  Teamwork: ["team", "together", "alongside", "crew", "group", "sort", "pack", "stock", "set ?up", "assist staff", "support staff", "help staff"],
  Leadership: ["lead", "coach", "mentor", "teach", "supervis", "organiz(?:e|es|ing)\\b", "coordinat", "train(?:s|ing)?\\b", "captain", "tutor"],
  "Critical thinking": ["problem", "solv", "plan(?:s|ning)?\\b", "research", "decid", "troubleshoot", "analyz", "science", "data\\b"],
  Professionalism: ["orientation", "background check", "reliab", "commit", "on time", "punctual", "responsib", "confidential", "training required", "dependab"],
  Technology: ["computer", "tech\\b", "technolog", "digital", "website", "social media", "data entry", "software", "apps?\\b", "coding", "photo", "video"],
  "Equity & inclusion": ["disabilit", "special needs", "divers", "refugee", "immigrant", "seniors?\\b", "elderly", "inclusi", "accessib", "low-income", "in need", "homeless", "veteran", "neighbors"],
  "Career & self-development": ["learn", "gain experience", "career", "develop", "explor", "hands-on", "skills"],
};
const wordRe = (w: string) => new RegExp(`\\b${w}`, "i");

const OUTDOOR = ["outdoor", "outside", "park", "garden", "trail", "prairie", "river", "creek", "forest", "farm", "cleanup", "clean-up", "planting", "restoration", "nature", "field"];
const INDOOR = ["library", "museum", "hospital", "pantry", "office", "kitchen", "store", "shop", "warehouse", "classroom", "indoor", "center", "gallery"];

function guessSetting(lower: string): Setting {
  const out = OUTDOOR.some((w) => new RegExp(`\\b${w}(?!ing)`).test(lower));
  const inn = INDOOR.some((w) => new RegExp(`\\b${w}`).test(lower));
  return out && inn ? "both" : out ? "outdoor" : inn ? "indoor" : "unknown";
}

export function keywordTags(l: ListingText): TagResult {
  const text = listingText(l);
  const tags: SkillTag[] = [];
  for (const skill of CAREER_SKILLS) {
    const hits = SKILL_WORDS[skill].map((w) => wordRe(w).exec(text)).filter((m): m is RegExpExecArray => !!m);
    if (!hits.length) continue;
    // Evidence: the whole word that matched, straight from the listing text
    const first = hits[0];
    const end = text.slice(first.index).search(/[^\w-]|$/);
    tags.push({
      skill,
      level: Math.min(3, hits.length) as 1 | 2 | 3,
      evidence: text.slice(first.index, first.index + Math.max(first[0].length, end)),
      confidence: Math.min(0.9, 0.3 + 0.2 * hits.length),
    });
  }
  return { tags, setting: guessSetting(` ${text.toLowerCase()} `), source: "keywords" };
}

// ─── The AI tagger ──────────────────────────────────────────────────────────

const TagSchema = z.object({
  skills: z.array(
    z.object({
      skill: z.enum(CAREER_SKILLS),
      level: z.number().int().min(1).max(3).describe("How much the role builds this skill: 1 = a little, 2 = some, 3 = a lot"),
      evidence: z.string().describe("Exact words copied from the listing that show this skill. Copy them character for character."),
      confidence: z.number().min(0).max(1),
    })
  ),
  setting: z.enum(["indoor", "outdoor", "both", "unknown"]).describe("Where the volunteering happens"),
});

const TAG_SYSTEM =
  "You read volunteer listings for high-school students and say which career-readiness skills the role builds. " +
  "Use only these skills:\n" +
  CAREER_SKILLS.map((s) => `- ${s}: ${SKILL_BLURBS[s]}`).join("\n") +
  "\nOnly include a skill when the listing's own words show it. For each one, copy the exact words from the listing " +
  "as evidence (a short phrase is best). Do not guess from the organization's name alone. Most listings build 1 to 4 skills.";

/** Keeps only skills on the list whose quote really appears in the listing. One tag per skill. */
export function validateTags(raw: { skill: string; level: number; evidence: string; confidence: number }[], text: string): SkillTag[] {
  const best = new Map<CareerSkill, SkillTag>();
  for (const s of raw) {
    if (!isCareerSkill(s.skill)) continue; // only skills on the list
    if (!quoteIsInText(s.evidence, text)) continue; // quote must really be there
    const level = Math.min(3, Math.max(1, Math.round(s.level))) as 1 | 2 | 3;
    const tag = { skill: s.skill, level, evidence: s.evidence.trim(), confidence: Math.max(0, Math.min(1, s.confidence)) };
    const prev = best.get(s.skill);
    if (!prev || tag.confidence > prev.confidence) best.set(s.skill, tag);
  }
  return Array.from(best.values());
}

export async function aiTags(l: ListingText): Promise<TagResult> {
  const text = listingText(l);
  const out = await askClaude(TagSchema, TAG_SYSTEM, text);
  return { tags: validateTags(out.skills, text), setting: out.setting, source: "ai" };
}

/** AI when a key is set, keyword rules otherwise (or if the AI call fails). */
export async function tagListing(l: ListingText): Promise<TagResult> {
  if (aiEnabled()) {
    try {
      return await aiTags(l);
    } catch (err) {
      console.error("AI skill tagging failed, using keyword rules:", err);
    }
  }
  return keywordTags(l);
}

export async function saveTags(opportunityId: string, r: TagResult) {
  await prisma.volunteerOpportunity.update({
    where: { id: opportunityId },
    data: { skillTags: JSON.stringify(r.tags), skillTagSource: r.source, setting: r.setting, skillTaggedAt: new Date() },
  });
}

/**
 * Tags every listing that has no tags yet. When the AI is available it also re-tags
 * listings that were only tagged by keyword rules, so adding the API key upgrades them all.
 */
export async function tagAllListings(opts: { force?: boolean } = {}) {
  const useAi = aiEnabled();
  const listings = await prisma.volunteerOpportunity.findMany({
    where: opts.force ? {} : { OR: [{ skillTags: null }, ...(useAi ? [{ skillTagSource: { not: "ai" } }] : [])] },
    select: { id: true, title: true, description: true, requirements: true },
  });
  let ai = 0;
  let keywords = 0;
  await mapLimit(listings, 4, async (l) => {
    const r = await tagListing(l);
    await saveTags(l.id, r);
    if (r.source === "ai") ai++;
    else keywords++;
  });
  return { tagged: listings.length, ai, keywords };
}
