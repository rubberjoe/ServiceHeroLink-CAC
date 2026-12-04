# How the AI works in ServiceHeroLink

## Turning on the AI

Set one environment variable (in `.env` locally, or on Render → **Environment**) and restart or redeploy:

```text
ANTHROPIC_API_KEY=<your key from https://console.anthropic.com/settings/keys>
```

Prefer Google Gemini? Set `GEMINI_API_KEY` instead (or as well, with `AI_PROVIDER=gemini`).
Every AI feature goes through `askClaude()` in `src/lib/ai.ts`, which sends the same prompt and
JSON schema to Gemini and validates the answer with the same checks. If Gemini is busy it tries
the next model in `GEMINI_MODEL`, and if all fail the feature falls back to the keyword rules.

The deploy step then re-tags every listing with the AI (replacing the keyword tags) and the
site starts using Claude for the features below. Without the key, every feature still works
on a simple keyword-rule fallback. Admins can check the status at **/admin → AI tools**.

Optional: `DISABLE_EMBEDDINGS=true` turns off meaning-based matching (feature 4) if the
server ever runs short on memory.

## How the AI works

Other apps track your hours. ServiceHeroLink plans what you learn next.

The AI never makes the final decision. Every AI feature is a pipeline where each step has a
job and gets checked:

```text
messy words  →  AI reads them with a fixed  →  clean data saved  →  our code decides  →  we measure it
(listings,      list and a required JSON       in the database      (filters, growth      against a simple
 reflections)   shape (structured output)                           formula, ranking)     baseline
```

- **Model:** Claude Opus 5.5 (`claude-opus-5-5`, Anthropic) for reading text and flyer photos,
  through the official SDK with structured outputs. `all-MiniLM-L6-v2` (run locally with
  transformers.js, no paid API) for embeddings.
- **Code:** `src/lib/ai.ts` (one place for all Claude calls), `skills.ts`, `skill-tagger.ts`,
  `growth.ts`, `recommend.ts`, `avoid.ts`, `embeddings.ts`, `reflections.ts`, `career.ts`,
  `safety.ts`, `flyer.ts`, `resume.ts`, `learn-weights.ts`.

### The skill list

The 8 NACE career-readiness competencies (National Association of Colleges and Employers):
Career & self-development, Communication, Critical thinking, Equity & inclusion, Leadership,
Professionalism, Teamwork, Technology.

### Features

1. **AI skill tags for every listing.** Each description goes to the model once with the 8
   skills. It returns which skills the listing builds, how much (1-3), and the exact words that
   prove it. Our code keeps a tag only if the skill is on the list **and the quoted words really
   appear in the listing** (a guard against the AI making things up).
2. **The growth formula and the skill balance score.** Students pick 2-3 *skills I want to
   build*. Each listing gets a growth score (0-100): how much it builds those skills, with less
   credit for skills the student already has lots of hours in.
   ```text
   need(s)   = (1.0 if s is a goal skill, else 0.3) / (1 + hours in s / 5)
   growth    = 100 × Σ level × need(skill) / Σ level
   final     = 0.6 × fit + 0.4 × growth          (after hard filters: age, avoid)
   balance   = 100 × entropy(hours across the 8 skills) / ln 8
   ```
   A shift's hours are split across the skills its listing builds, by level. Cards say why:
   "Builds Leadership, one of your goal skills (0 hours so far)." The balance chart is on
   **My Hours** and **Skill Growth**.
3. **Avoid really works.** The student types what to avoid ("allergic to cats, nothing before
   9, not on Sundays"). The AI only turns the words into rules; our code applies them as hard
   filters everywhere (lists, dashboard, Discover, Squad, career plans), so an avoided listing
   can never sneak in. The page shows the rules it understood.
4. **Matching by meaning (embeddings).** Listings and the student's own description become
   384-number vectors; similar meaning points the same way. Similarity (scaled per student) is
   blended into the Interests part of fit, so "I love little kids" finds childcare listings
   even when no tag says "kids".
5. **Reflections become skill evidence.** After a shift, the student writes 2-3 sentences. The
   AI picks out the skills they used and quotes the sentence that proves it (same quote check):
   "Practiced Leadership: 'I showed two new volunteers how to sort cans.'"
6. **Career path planner (retrieval).** "I want to be a nurse" → the AI picks 3 of the 8
   skills → our code finds the real listings with the highest growth score for them → the AI
   writes a 3-step plan using **only** those listings → our code checks every listing in the
   plan is one it was given, or throws the plan away.

Add-ons: **A. Safety check on new listings** (money, personal info, unsafe for minors, private
meeting place; flagged listings wait for an admin) · **B. Snap a flyer** (an organization
photographs a paper flyer and the form fills itself; our code rejects past dates and bad ZIPs)
· **C. Résumé bullets** from verified hours and the student's own words (hours are added by our
code, never the AI) · **D. Learning to rank** (learns the fit/growth weights from real
applications once there are at least 100, and only saves them if they beat 0.6/0.4 on students
it didn't train on).

**Student flyer scanner** (`/scan-flyer`, `src/lib/flyer-match.ts`). A student photographs a
flyer they found (or types it in when the AI is off). Our code compares it with every open
listing (organization name, title, date, place, cause, and meaning via the embedding model) and
shows up to 3 matches with the reasons, so the student can sign up there and get verified hours.
If none fits, they can save it as a **private plan** (`PersonalPlan` table): only that student
sees it, on My Shifts and in their calendar file. Hours from private plans are shown on My Hours
as "not verified" and never count toward verified hours or skill growth.

### Privacy

We never send a student's name, email or ZIP code to the AI. We send only the text a task
needs: a listing description, a reflection, an avoid phrase, a career goal. Student-typed text
is run through `redactForAI()` first, which removes ZIP codes, emails, phone numbers and street
addresses. Embeddings are computed on our own server.

### Tests and results

All test scripts are read-only on the database. See [`evals/README.md`](../evals/README.md) for details.

| Test | Command | Result so far |
| --- | --- | --- |
| Growth formula: 20 made-up students × 10 picks | `npm run eval:growth` | With keyword tags (Oct 16): see table below. **Re-run after the AI tags exist.** |
| Avoid → rules, 20 phrases | `npm run eval:avoid` (`-- --ai` for Claude) | Keyword rules: 20 of 20 correct (19 before the Oct 17 negation update). AI: run with the key. |
| Avoid → rules, 15 harder "not / but / only" phrases | `npm run eval:avoid -- evals/avoid-phrases-negation.json` | Keyword rules: 15 of 15 correct. AI: run with the key. |
| Safety check, 20 bad + 20 normal listings | `npm run eval:safety` (`-- --ai`, `-- --real`) | Keyword rules: caught 20 of 20, 0 of 20 false alarms; held 1 of 86 real listings (it does ask volunteers to pay program fees). |
| Career planner, 10 careers | `npm run eval:career` | 30 of 30 suggested listings are real, open listings. |
| Skill tags vs. your own tags on 30 listings | `npm run eval:tagger` | **Needs your hand tags** in `evals/tagger-gold.csv` first. |
| Reflections vs. your tags on 20 real reflections | `npm run eval:reflections` | **Needs 20 real reflections** in `evals/reflections-gold.csv`. |
| Embeddings, hit rate at 5 | `npm run eval:embeddings` | **Needs 10 friends' favorites** in `evals/favorites.json`. |
| Learning to rank | `npm run ai:learn-weights -- --dry-run` | 27 applications so far; needs 100. Weights stay 0.6/0.4. |

Growth simulation with keyword tags (before the AI tags; run Oct 16, before the keyword
rules were updated on Oct 17, so re-run it for current numbers):

| Average after 10 picks | Balance score | Goal skills reached | Average fit of picks |
| --- | --- | --- | --- |
| Today's scoring (fit only) | 48.6 | 0.20 of 2.4 | 71.4 |
| Growth formula 0.7 / 0.3 | 64.2 | 0.45 of 2.4 | 68.9 |
| Growth formula 0.6 / 0.4 | 67.5 | 0.50 of 2.4 | 67.4 |
| Growth formula 0.5 / 0.5 | 69.8 | 0.65 of 2.4 | 66.3 |

Honest caveat: the avoid phrases, the safety test listings and the keyword rules were all
written by the same author (with an AI coding assistant), so those keyword scores are
optimistic. Write your own new phrases and listings for a fair test.

**How the keyword rules handle "not", "don't" and "but"** (`src/lib/negation.ts`): text is
split into clauses, and each clause is marked negative ("no", "don't", "can't", "hate",
"scared of", "allergic"), positive ("love", "fine", "only") or a double negative that means
yes ("don't mind", "not afraid of", "no problem with"). So "I love animals but kids scare me"
avoids only kids, "I'm only free 3-6pm" becomes a time window, a reflection saying "I didn't
talk to anyone" doesn't count as Communication, and "we never ask for your home address"
doesn't trip the safety check.

### Fit (the original match score)

Weights: Interests/Categories 25%, Skills 20%, Distance 20%, Age 15%, Days 12%, Times 8%.
Distance uses ZIP centroids + Haversine. Unknown ZIPs never invent a location. Interests now
blend in meaning similarity, and when a listing has no hand-entered skills, Skills compares
the career skills it builds with what the student is already good at.
