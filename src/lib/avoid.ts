import { z } from "zod/v4";
import { aiEnabled, askClaude, redactForAI } from "@/lib/ai";
import { CAUSES, DAYS } from "@/lib/causes";

/**
 * Feature 3: make "avoid" really work.
 * The AI (or the keyword reader without a key) only translates what the student typed into
 * these rules. applyAvoid() is plain code that uses them as hard filters, so a listing the
 * student wants to avoid can never sneak into their recommendations.
 */

export type AvoidRules = {
  avoidCategories: string[]; // canonical causes
  earliestStart: string | null; // "HH:MM" — hide listings that start before this
  latestEnd: string | null; // "HH:MM" — hide listings that end after this
  avoidDays: string[];
  indoorOnly: boolean;
  outdoorOnly: boolean;
};

export const NO_RULES: AvoidRules = { avoidCategories: [], earliestStart: null, latestEnd: null, avoidDays: [], indoorOnly: false, outdoorOnly: false };

const HHMM = /^([01]\d|2[0-3]):[0-5]\d$/;

/** Makes any object safe to use as rules: unknown causes/days dropped, bad times nulled. */
export function cleanRules(v: unknown): AvoidRules {
  const o = (v && typeof v === "object" ? v : {}) as Record<string, unknown>;
  const list = (x: unknown, allowed: string[]) =>
    Array.isArray(x) ? allowed.filter((a) => x.some((y) => typeof y === "string" && y.toLowerCase() === a.toLowerCase())) : [];
  const time = (x: unknown) => (typeof x === "string" && HHMM.test(x) ? x : null);
  const indoorOnly = o.indoorOnly === true;
  return {
    avoidCategories: list(o.avoidCategories, CAUSES),
    earliestStart: time(o.earliestStart),
    latestEnd: time(o.latestEnd),
    avoidDays: list(o.avoidDays, DAYS),
    indoorOnly,
    outdoorOnly: !indoorOnly && o.outdoorOnly === true,
  };
}

export function parseStoredRules(raw: string | null | undefined): AvoidRules {
  if (!raw) return NO_RULES;
  try {
    return cleanRules(JSON.parse(raw));
  } catch {
    return NO_RULES;
  }
}

export function hasRules(r: AvoidRules) {
  return r.avoidCategories.length > 0 || r.avoidDays.length > 0 || !!r.earliestStart || !!r.latestEnd || r.indoorOnly || r.outdoorOnly;
}

const fmt = (hhmm: string) => {
  const [h, m] = hhmm.split(":").map(Number);
  return `${h % 12 || 12}${m ? `:${String(m).padStart(2, "0")}` : ""} ${h < 12 ? "AM" : "PM"}`;
};

/** Human-readable chips so the student can check what we understood. */
export function describeRules(r: AvoidRules): string[] {
  return [
    ...r.avoidCategories.map((c) => `No ${c}`),
    ...(r.earliestStart ? [`Nothing before ${fmt(r.earliestStart)}`] : []),
    ...(r.latestEnd ? [`Nothing after ${fmt(r.latestEnd)}`] : []),
    ...r.avoidDays.map((d) => `Not on ${d}s`),
    ...(r.indoorOnly ? ["Indoors only"] : []),
    ...(r.outdoorOnly ? ["Outdoors only"] : []),
  ];
}

// ─── Applying the rules (our code decides) ──────────────────────────────────

export type AvoidableListing = {
  categories?: { category: { name: string } }[];
  startTime?: string | null;
  endTime?: string | null;
  daysOfWeek?: string | null;
  setting?: string | null;
};

/** Returns why the listing is hidden, or null if it passes every rule. Unknown details never hide a listing. */
export function applyAvoid(r: AvoidRules, l: AvoidableListing): string | null {
  const cats = (l.categories ?? []).map((c) => c.category.name.toLowerCase());
  const hitCat = r.avoidCategories.find((c) => cats.includes(c.toLowerCase()));
  if (hitCat) return `You asked to avoid ${hitCat}`;
  if (r.earliestStart && l.startTime && HHMM.test(l.startTime) && l.startTime < r.earliestStart) return `Starts before ${fmt(r.earliestStart)}`;
  if (r.latestEnd && l.endTime && HHMM.test(l.endTime) && l.endTime > r.latestEnd) return `Ends after ${fmt(r.latestEnd)}`;
  if (r.avoidDays.length) {
    let days: string[] = [];
    try {
      days = JSON.parse(l.daysOfWeek || "[]");
    } catch {}
    const avoid = r.avoidDays.map((d) => d.toLowerCase());
    if (days.length && days.every((d) => avoid.includes(String(d).toLowerCase()))) return `Only on days you asked to avoid`;
  }
  if (r.indoorOnly && (l.setting === "outdoor" || l.setting === "both")) return "Outdoor work";
  if (r.outdoorOnly && (l.setting === "indoor" || l.setting === "both")) return "Indoor work";
  return null;
}

// ─── Translating words into rules ───────────────────────────────────────────

const RuleSchema = z.object({
  avoidCategories: z.array(z.enum(CAUSES as [string, ...string[]])).describe("Causes whose listings should be hidden"),
  earliestStart: z.string().nullable().describe("24-hour HH:MM. Hide listings starting before this. 'No mornings' = 12:00. Null if not stated."),
  latestEnd: z.string().nullable().describe("24-hour HH:MM. Hide listings ending after this. 'No evenings' = 17:00. Null if not stated."),
  avoidDays: z.array(z.enum(DAYS as [string, ...string[]])).describe("Days to avoid; weekends = Saturday and Sunday; weekdays = Monday to Friday"),
  indoorOnly: z.boolean().describe("True if they want to avoid outdoor work"),
  outdoorOnly: z.boolean().describe("True if they want to avoid indoor work"),
});

const RULE_SYSTEM =
  "A high-school student typed what they want to AVOID when volunteering. Turn it into filter rules. " +
  "Everything they wrote is something to avoid. Think about what each phrase implies: an allergy to cats or dogs means avoiding Animals; " +
  "being squeamish about blood or needles means avoiding Healthcare; 'I can't do mornings' means earliestStart 12:00; " +
  "'nothing before 9' means earliestStart 09:00; 'no late nights' means latestEnd 20:00. Only set what they actually said; leave the rest empty, null or false.\n" +
  `Causes: ${CAUSES.join(", ")}`;

export async function rulesFromText(text: string): Promise<{ rules: AvoidRules; source: "ai" | "keywords" }> {
  const t = text.trim().slice(0, 500);
  if (!t) return { rules: NO_RULES, source: "keywords" };
  if (aiEnabled()) {
    try {
      const out = await askClaude(RuleSchema, RULE_SYSTEM, redactForAI(t), { maxTokens: 1500 });
      return { rules: cleanRules(out), source: "ai" };
    } catch (err) {
      console.error("AI avoid rules failed, using keyword reader:", err);
    }
  }
  return { rules: keywordRules(t), source: "keywords" };
}

/** The simple baseline: word lists and a few time patterns. */
const CAUSE_WORDS: Record<string, string[]> = {
  Animals: ["animal", "dog", "cat", "pet", "zoo", "horse", "fur", "dander"],
  "Arts & Culture": ["art", "museum", "theater", "theatre", "music"],
  "Community Service": ["community service"],
  "Disability Services": ["disab", "special needs"],
  Education: ["tutor", "teach", "school", "homework", "classroom"],
  Environment: ["environment", "garden", "trash", "cleanup", "clean-up", "dirt", "planting"],
  "Family Support": ["family support"],
  "Food Assistance": ["food", "pantry", "kitchen", "cooking", "meal"],
  Healthcare: ["hospital", "blood", "needle", "medical", "sick", "nursing"],
  History: ["history", "historic"],
  Housing: ["housing", "construction", "build"],
  "Senior Assistance": ["senior", "elderly", "old people", "nursing home"],
  "Sports & Recreation": ["sport", "athlet", "soccer", "basketball", "gym"],
  STEM: ["stem", "coding", "robot", "science"],
  Veterans: ["veteran", "military"],
  Youth: ["kid", "child", "toddler", "baby", "babies", "little ones"],
};

function to24(h: number, min: string | undefined, ampm: string | undefined, fallbackPm: boolean) {
  const pm = ampm ? ampm.toLowerCase().startsWith("p") : fallbackPm;
  const hh = (h % 12) + (pm ? 12 : 0);
  return `${String(hh).padStart(2, "0")}:${min ?? "00"}`;
}

export function keywordRules(text: string): AvoidRules {
  const t = ` ${text.toLowerCase()} `;
  // Match at the start of a word, so "art" doesn't fire on "start" or "cat" on "education"
  const has = (w: string) => new RegExp(`\\b${w.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`).test(t);
  const avoidCategories = CAUSES.filter((c) => (CAUSE_WORDS[c] ?? []).some(has));

  let earliestStart: string | null = null;
  let latestEnd: string | null = null;
  const before = /before\s+(\d{1,2})(?::([0-5]\d))?\s*(am|pm|a\.m\.|p\.m\.)?/.exec(t);
  if (before) earliestStart = to24(Number(before[1]), before[2], before[3], Number(before[1]) < 7);
  else if (has("morning") || has("early")) earliestStart = has("early") && !has("morning") ? "09:00" : "12:00";
  const after = /after\s+(\d{1,2})(?::([0-5]\d))?\s*(am|pm|a\.m\.|p\.m\.)?/.exec(t);
  if (after) latestEnd = to24(Number(after[1]), after[2], after[3], Number(after[1]) < 12);
  else if (has("evening") || has("night") || has("late")) latestEnd = has("evening") ? "17:00" : "20:00";

  // Whole words only. "Sun" is left out as an abbreviation because "the sun" is common.
  const dayWord = (d: string) => {
    const full = d.toLowerCase();
    const short = full.slice(0, 3);
    return new RegExp(`\\b(${full}${short === "sun" ? "" : `|${short}`})s?\\b`);
  };
  let avoidDays = DAYS.filter((d) => dayWord(d).test(t));
  if (has("weekend")) avoidDays = Array.from(new Set([...avoidDays, "Saturday", "Sunday"]));
  if (has("weekday") || has("school night") || has("school day")) avoidDays = Array.from(new Set([...avoidDays, ...DAYS.slice(0, 5)]));

  const outdoor = ["outdoor", "outside", "heat", "the sun", "bugs", "rain", "cold weather"].some(has);
  const indoor = ["indoor", "inside", "stuck in", "office"].some(has);
  return cleanRules({ avoidCategories, earliestStart, latestEnd, avoidDays, indoorOnly: outdoor && !indoor, outdoorOnly: indoor && !outdoor });
}
