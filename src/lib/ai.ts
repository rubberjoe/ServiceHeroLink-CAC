import Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import { toJSONSchema, type z } from "zod/v4";

/**
 * One place for every AI call in the app. Claude when ANTHROPIC_API_KEY is set, otherwise
 * Google Gemini when GEMINI_API_KEY is set (AI_PROVIDER=gemini|claude picks one when both are).
 *
 * - The model only ever turns words into data with a fixed JSON shape (structured output).
 *   Our own code checks that data and makes every decision.
 * - Every feature has a non-AI fallback, so the site works with no ANTHROPIC_API_KEY.
 * - Privacy: callers send only the text the task needs (a listing description, a
 *   reflection), never a student's name or email. Student-typed text goes through
 *   redactForAI() first so a ZIP code, email or phone number typed into it never leaves.
 */

const CLAUDE_MODEL = "claude-opus-5-5";
// Tried in order: Gemini often answers "high demand" (503) on one model while another is free
const GEMINI_MODELS = (process.env.GEMINI_MODEL || "gemini-3.8-flash,gemini-3.7-flash").split(",").map((m) => m.trim()).filter(Boolean);

export function aiProvider(): "claude" | "gemini" | null {
  const claude = !!process.env.ANTHROPIC_API_KEY;
  const gemini = !!process.env.GEMINI_API_KEY;
  if (process.env.AI_PROVIDER === "gemini" && gemini) return "gemini";
  if (process.env.AI_PROVIDER === "claude" && claude) return "claude";
  return claude ? "claude" : gemini ? "gemini" : null;
}

/** The model name shown on /admin → AI tools. */
export const AI_MODEL = aiProvider() === "gemini" ? GEMINI_MODELS[0] : CLAUDE_MODEL;

export function aiEnabled(): boolean {
  return aiProvider() !== null;
}

let client: Anthropic | null = null;
function getClient() {
  client ??= new Anthropic();
  return client;
}

type Content = Anthropic.Beta.BetaContentBlockParam[];

export async function askClaude<T extends z.ZodType>(
  schema: T,
  system: string,
  content: string | Content,
  opts: { maxTokens?: number; effort?: "low" | "medium" | "high" } = {}
): Promise<z.infer<T>> {
  if (aiProvider() === "gemini") return askGemini(schema, system, content, opts);
  const res = await getClient().beta.messages.parse({
    model: CLAUDE_MODEL,
    max_tokens: opts.maxTokens ?? 4000,
    output_config: { effort: opts.effort ?? "low", format: betaZodOutputFormat(schema) },
    // If the main model declines, the API retries on a fallback model instead of failing.
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
    system,
    messages: [{ role: "user", content }],
  });
  const p = res.stop_reason === "refusal" ? null : res.parsed_output;
  if (!p) throw new Error(`No parsed output (stop_reason: ${res.stop_reason})`);
  return p as z.infer<T>;
}

/**
 * Same contract as the Claude path: the model must return JSON matching `schema`, and the
 * result is validated with the same zod schema, so callers can't tell the providers apart.
 */
async function askGemini<T extends z.ZodType>(
  schema: T,
  system: string,
  content: string | Content,
  opts: { maxTokens?: number }
): Promise<z.infer<T>> {
  const parts = (typeof content === "string" ? [{ type: "text", text: content } as const] : content).map((b) => {
    if (b.type === "text") return { text: b.text };
    if (b.type === "image" && b.source.type === "base64") return { inlineData: { mimeType: b.source.media_type, data: b.source.data } };
    throw new Error(`Gemini path can't send a ${b.type} block`);
  });
  const jsonSchema = geminiSchema(toJSONSchema(schema));
  const request = (strict: boolean) =>
    JSON.stringify({
      // Without a strict schema, the schema goes into the instructions instead
      systemInstruction: { parts: [{ text: strict ? system : `${system}\n\nReply with only JSON matching this JSON Schema:\n${JSON.stringify(jsonSchema)}` }] },
      contents: [{ role: "user", parts }],
      generationConfig: { responseMimeType: "application/json", ...(strict ? { responseJsonSchema: jsonSchema } : {}), maxOutputTokens: opts.maxTokens ?? 4000 },
    });

  let lastError = "";
  let strict = true;
  for (const model of GEMINI_MODELS) {
    for (let attempt = 0; attempt < 3; attempt++) {
      await geminiSlot();
      const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": process.env.GEMINI_API_KEY! },
        body: request(strict),
        // A stuck request gives up so the caller can fall back to its rules instead of hanging
        signal: AbortSignal.timeout(GEMINI_TIMEOUT_MS),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        const text = (data.candidates?.[0]?.content?.parts ?? []).map((p: { text?: string }) => p.text ?? "").join("");
        if (!text) throw new Error(`No output from ${model} (finishReason: ${data.candidates?.[0]?.finishReason ?? "none"})`);
        // Tolerate a ```json fence when the schema went in the instructions
        return schema.parse(JSON.parse(text.replace(/^\s*```(?:json)?\s*|\s*```\s*$/g, ""))) as z.infer<T>;
      }
      lastError = `${model}: ${res.status} ${quotaDetails(data.error) || data.error?.message || ""}`.slice(0, 300);
      console.error("Gemini error:", lastError);
      if (res.status === 400 && strict && /schema|json|field|invalid argument/i.test(data.error?.message ?? "")) {
        strict = false; // Gemini rejected the schema itself: retry with it in the instructions
        continue;
      }
      // Out of quota: retrying only burns more of it, so go straight to the next model (own quota)
      if (res.status === 429) break;
      // Busy: wait briefly and retry
      if (res.status >= 500 && attempt < 1) await new Promise((r) => setTimeout(r, 1500));
      else break;
    }
  }
  throw new Error(`Gemini request failed (${lastError})`);
}

// The free Gemini tier allows ~10 requests a minute; stay under it (GEMINI_RPM to change)
const GEMINI_RPM = Math.max(1, Number(process.env.GEMINI_RPM) || 8);
// ...and leave a short gap between requests so they never go out in a burst
const GEMINI_MIN_GAP_MS = Math.max(0, Number(process.env.GEMINI_MIN_GAP_MS ?? 2000));
const sent: number[] = [];
const GEMINI_TIMEOUT_MS = Math.max(5000, Number(process.env.GEMINI_TIMEOUT_MS) || 30000);
/** Waits until another Gemini request fits: at least the minimum gap since the last one, and within the minute's budget. */
async function geminiSlot() {
  for (;;) {
    const now = Date.now();
    while (sent.length && now - sent[0] >= 60000) sent.shift();
    const last = sent[sent.length - 1];
    const gapWait = last === undefined ? 0 : last + GEMINI_MIN_GAP_MS - now;
    const minuteWait = sent.length < GEMINI_RPM ? 0 : 60000 - (now - sent[0]) + 50;
    const wait = Math.max(gapWait, minuteWait);
    if (wait <= 0) {
      sent.push(now);
      return;
    }
    await new Promise((r) => setTimeout(r, wait));
  }
}

/** For quota errors, which limit was hit (per minute / per day / not free) and when to retry. */
function quotaDetails(err: { details?: { "@type"?: string; violations?: { quotaId?: string; quotaValue?: string }[]; retryDelay?: string }[] } | undefined) {
  const parts: string[] = [];
  for (const d of err?.details ?? []) {
    for (const v of d.violations ?? []) if (v.quotaId) parts.push(`${v.quotaId}${v.quotaValue != null ? ` (limit ${v.quotaValue})` : ""}`);
    if (d.retryDelay) parts.push(`retry in ${d.retryDelay}`);
  }
  return parts.length ? `quota exceeded: ${parts.join(", ")}` : "";
}

/** zod's JSON Schema, trimmed to what Gemini accepts (no $schema, no ±2^53 integer bounds). */
function geminiSchema(node: unknown): Record<string, unknown> {
  const walk = (n: unknown): unknown => {
    if (Array.isArray(n)) return n.map(walk);
    if (!n || typeof n !== "object") return n;
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(n)) {
      if (k === "$schema") continue;
      if ((k === "minimum" || k === "maximum") && typeof v === "number" && Math.abs(v) >= Number.MAX_SAFE_INTEGER) continue;
      out[k] = walk(v);
    }
    return out;
  };
  return walk(node) as Record<string, unknown>;
}

/** Removes ZIP codes, emails, phone numbers and street addresses from student-typed text. */
export function redactForAI(text: string): string {
  return text
    .replace(/[\w.+-]+@[\w-]+\.[\w.]+/g, "[email]")
    .replace(/(\+?1[\s.-]?)?\(?\d{3}\)?[\s.-]\d{3}[\s.-]\d{4}\b/g, "[phone]")
    .replace(/\b\d{1,5}\s+\w+(\s\w+)?\s(st|street|ave|avenue|rd|road|dr|drive|ln|lane|blvd|ct|court)\b\.?/gi, "[address]")
    .replace(/\b\d{5}(-\d{4})?\b/g, "[zip]");
}

/**
 * The hallucination guard: a quote the model gives as evidence must really appear in the
 * source text. Compares case-insensitively and ignores differences in spacing and quote marks.
 */
export function quoteIsInText(quote: string, text: string): boolean {
  const norm = (s: string) =>
    s
      .toLowerCase()
      .replace(/[‘’]/g, "'")
      .replace(/[“”]/g, '"')
      .replace(/\s+/g, " ")
      .trim();
  const q = norm(quote).replace(/^["'.\s]+|["'.\s]+$/g, "");
  return q.length >= 4 && norm(text).includes(q);
}

/** Runs async jobs with at most `limit` running at once. */
export async function mapLimit<T, R>(items: T[], limit: number, fn: (item: T, i: number) => Promise<R>): Promise<R[]> {
  const out: R[] = new Array(items.length);
  let next = 0;
  await Promise.all(
    Array.from({ length: Math.min(limit, items.length) }, async () => {
      while (next < items.length) {
        const i = next++;
        out[i] = await fn(items[i], i);
      }
    })
  );
  return out;
}
