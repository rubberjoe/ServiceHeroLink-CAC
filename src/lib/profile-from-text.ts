import { z } from "zod/v4";
import { DAYS, TIMES } from "@/lib/causes";
import { aiEnabled, askClaude, redactForAI } from "@/lib/ai";
import { CAREER_SKILLS, cleanGoalSkills, type CareerSkill } from "@/lib/skills";

export type ParsedProfile = {
  age: number | null;
  zipCode: string | null;
  interests: string[];
  skills: string[];
  days: string[];
  times: string[];
  travel: number | null;
  summary: string;
  goalSkills: CareerSkill[];
  source: "ai" | "keywords";
};

/**
 * Turns "I'm 16, love animals, free Saturday mornings near 60187" into profile fields.
 * Uses Claude when ANTHROPIC_API_KEY is set; otherwise a simple keyword reader, so the
 * feature still works in a demo with no key. The ZIP code is always read by our own code
 * and removed before the text goes to the AI.
 */
export async function profileFromText(text: string, categories: string[], skills: string[]): Promise<ParsedProfile> {
  if (aiEnabled()) {
    try {
      return await withClaude(text, categories, skills);
    } catch (err) {
      console.error("AI profile failed, using keyword reader:", err);
    }
  }
  return withKeywords(text, categories, skills);
}

async function withClaude(text: string, categories: string[], skills: string[]): Promise<ParsedProfile> {
  const Schema = z.object({
    age: z.number().int().nullable().describe("Age in years if stated, else null"),
    interests: z.array(z.string()).describe("Causes from the allowed list that fit what they care about"),
    skills: z.array(z.string()).describe("Skills from the allowed list they clearly have"),
    days: z.array(z.enum(DAYS as [string, ...string[]])).describe("Days they said they are free; weekends = Saturday and Sunday"),
    times: z.array(z.enum(TIMES)).describe("Parts of the day they are free"),
    travel: z.number().int().nullable().describe("How many miles they will travel if stated or clearly implied, else null"),
    goalSkills: z
      .array(z.enum(CAREER_SKILLS))
      .describe("Career skills they say they want to get better at or build (not ones they already have); empty if not said"),
    summary: z.string().describe("One friendly sentence, addressed to the student, saying what you understood"),
  });

  const p = await askClaude(
    Schema,
    "You fill in a volunteer-matching profile for a high-school student from their own description. " +
      "Only use the allowed values. Leave a field empty or null when the student did not say it; never guess an age. " +
      "Location details were removed for privacy; ignore placeholders like [zip].\n" +
      `Allowed causes: ${categories.join(", ")}\nAllowed skills: ${skills.join(", ")}`,
    redactForAI(text),
    { maxTokens: 2000 }
  );
  const pick = (allowed: string[], got: string[]) => allowed.filter((a) => got.some((g) => g.toLowerCase() === a.toLowerCase()));
  return {
    ...p,
    interests: pick(categories, p.interests),
    skills: pick(skills, p.skills),
    age: p.age != null && p.age >= 10 && p.age <= 100 ? p.age : null,
    zipCode: /\b(\d{5})\b/.exec(text)?.[1] ?? null,
    goalSkills: cleanGoalSkills(p.goalSkills),
    travel: p.travel != null ? Math.min(50, Math.max(1, p.travel)) : null,
    source: "ai",
  };
}

// Words that point to a cause, for the no-key fallback. Keys are lowercase category names.
const CAUSE_WORDS: Record<string, string[]> = {
  animals: ["animal", "dog", "cat", "pet", "zoo", "horse", "wildlife"],
  environment: ["environment", "nature", "outdoor", "outside", "park", "tree", "garden", "climate", "clean"],
  education: ["tutor", "teach", "school", "read", "math", "science", "homework", "stem"],
  youth: ["kid", "child", "youth", "camp", "mentor"],
  "food assistance": ["food", "pantry", "meal", "hunger", "cook", "kitchen"],
  healthcare: ["hospital", "health", "medical", "doctor", "nurse"],
  "senior assistance": ["senior", "elderly", "older", "grandparent", "nursing home"],
  "arts & culture": ["art", "music", "museum", "paint", "theater", "draw"],
  history: ["history", "museum", "historic"],
  "sports & recreation": ["sport", "soccer", "basketball", "baseball", "coach", "recreation", "game"],
  stem: ["stem", "science", "coding", "robot", "engineer", "computer"],
  housing: ["housing", "habitat", "build homes", "homeless"],
  veterans: ["veteran", "military"],
  "disability services": ["disab", "special needs", "accessib"],
  "community service": ["community", "neighbor", "help out"],
};
const SKILL_WORDS: Record<string, string[]> = {
  "animal care": ["animal", "dog", "pet"],
  driving: ["drive", "driving", "license", "car"],
  leadership: ["lead", "captain", "president"],
  teamwork: ["team"],
  "customer service": ["customer", "cashier", "retail"],
  organization: ["organiz", "sort"],
  lifting: ["lift", "strong", "heavy"],
  "outdoor work": ["outdoor", "outside", "garden"],
  sports: ["sport", "soccer", "basketball"],
};

function withKeywords(text: string, categories: string[], skills: string[]): ParsedProfile {
  const t = ` ${text.toLowerCase()} `;
  const has = (w: string) => t.includes(w);
  const interests = categories.filter((c) => (CAUSE_WORDS[c.toLowerCase()] ?? [c.toLowerCase()]).some(has));
  const skillHits = skills.filter((s) => (SKILL_WORDS[s.toLowerCase()] ?? [s.toLowerCase()]).some(has));

  let days = DAYS.filter((d) => has(d.toLowerCase()) || has(d.toLowerCase().slice(0, 3) + " "));
  if (has("weekend")) days = Array.from(new Set([...days, "Saturday", "Sunday"]));
  if (has("weekday") || has("after school")) days = Array.from(new Set([...days, ...DAYS.slice(0, 5)]));
  const times = TIMES.filter((x) => has(x)).concat(has("after school") && !has("afternoon") ? ["afternoon" as const] : []);

  const age = Number(/\b(1[0-9]|[2-9][0-9])\s*(?:years?\s*old|yo\b|y\/o)/.exec(t)?.[1] ?? /\bi'?m\s+(1[0-9])\b/.exec(t)?.[1] ?? NaN);
  const zip = /\b(\d{5})\b/.exec(t)?.[1] ?? null;
  const travel = Number(/(\d{1,2})\s*(?:mi\b|miles?)/.exec(t)?.[1] ?? NaN);

  const bits = [
    interests.length ? `you care about ${interests.slice(0, 3).join(", ").toLowerCase()}` : "",
    days.length ? `you're free on ${days.length === 7 ? "any day" : days.join(", ")}` : "",
  ].filter(Boolean);
  return {
    age: Number.isFinite(age) ? age : null,
    zipCode: zip,
    interests,
    skills: skillHits,
    days,
    times,
    travel: Number.isFinite(travel) ? Math.min(50, Math.max(1, travel)) : null,
    summary: bits.length ? `Got it: ${bits.join(" and ")}.` : "I couldn't pick much out of that. Try mentioning causes you like and the days you're free.",
    goalSkills: keywordGoals(t),
    source: "keywords",
  };
}

// "I want to get better at public speaking" → Communication. Only counts after a wanting phrase.
const GOAL_WORDS: [CareerSkill, string[]][] = [
  ["Communication", ["public speaking", "speaking", "talking to people", "communicat"]],
  ["Leadership", ["lead", "in charge"]],
  ["Teamwork", ["teamwork", "working with others", "team"]],
  ["Technology", ["tech", "coding", "computer"]],
  ["Critical thinking", ["problem solving", "problem-solving", "critical thinking", "decision"]],
  ["Professionalism", ["responsib", "on time", "professional", "time management"]],
  ["Equity & inclusion", ["inclusion", "different backgrounds", "diversity"]],
  ["Career & self-development", ["career", "figure out what i want", "future job"]],
];

function keywordGoals(t: string): CareerSkill[] {
  const m = /(want to|wanna|get better at|improve|learn|work on|practice)\s+([^.!?]*)/.exec(t);
  if (!m) return [];
  return GOAL_WORDS.filter(([, words]) => words.some((w) => m[2].includes(w)))
    .map(([s]) => s)
    .slice(0, 3);
}
