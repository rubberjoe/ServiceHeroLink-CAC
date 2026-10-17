import Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import type { z } from "zod/v4";

/**
 * One place for every Claude call in the app.
 *
 * - The model only ever turns words into data with a fixed JSON shape (structured output).
 *   Our own code checks that data and makes every decision.
 * - Every feature has a non-AI fallback, so the site works with no ANTHROPIC_API_KEY.
 * - Privacy: callers send only the text the task needs (a listing description, a
 *   reflection), never a student's name or email. Student-typed text goes through
 *   redactForAI() first so a ZIP code, email or phone number typed into it never leaves.
 */

export const AI_MODEL = "claude-opus-5-5";

export function aiEnabled(): boolean {
  return !!process.env.ANTHROPIC_API_KEY;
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
  const res = await getClient().beta.messages.parse({
    model: AI_MODEL,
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
