# ServiceHeroLink

**Find volunteer opportunities that actually fit you, and turn your service hours into proof of real skills.**

Joseph and Lucas Maillet · Built for the 2026 Congressional App Challenge

**Live site: [volunteermatch-mbnl.onrender.com](https://volunteermatch-mbnl.onrender.com)**. Click
**Try the demo** for a ready-made student or organization account, no sign-up needed.

![ServiceHeroLink home page](docs/screenshot.webp)

## What it is

High school students need volunteer hours for graduation, clubs and scholarships, but most
volunteer sites are long lists that ignore a student's age and schedule, and finished hours end up
as a number on a form. Small nonprofits, meanwhile, struggle to find teen volunteers.

ServiceHeroLink matches students with opportunities near them in DuPage County, Illinois, and
explains every match:

- **Smart matching.** Every listing gets a match score from the student's interests, skills,
  distance, age and schedule, with the reasons shown ("Free on Saturday mornings", "4.2 mi away").
  An AI model also matches by meaning, so "I love little kids" finds childcare listings.
- **Hard rules the AI can't break.** Age limits and each student's "avoid" list ("allergic to cats,
  nothing before 9") are filters, so an unsafe or unwanted listing never shows up.
- **Hours become skills.** After a shift, a student writes a short reflection; the AI picks out the
  career skills they used and quotes their own words as proof. A career planner turns a goal like
  "I want to be a nurse" into real next steps.
- **Verified hours.** Organizations accept applications, schedule shifts and confirm completed
  hours, so students get a printable record they can trust.
- **Help for nonprofits.** Organizations post listings (or photograph a paper flyer and let the AI
  fill in the form), review applicants, run check-ins, and send one-tap thank-you notes.
- **For everyone.** Works in English and Spanish, installs as a phone app, and keeps working with
  simple keyword rules if the AI is unavailable.

More detail on every AI feature, its guardrails and its test results is in
[docs/AI.md](docs/AI.md).

## Tech stack

- [Next.js 14](https://nextjs.org/) (App Router), React, TypeScript and Tailwind CSS
- PostgreSQL with [Prisma](https://www.prisma.io/)
- [NextAuth](https://next-auth.js.org/) for sign-in
- AI: Claude, Gemini or OpenAI (whichever key you set) for reading text and flyer photos, and the
  open `all-MiniLM-L6-v2` model, run on our own server, for matching by meaning
- Hosted on [Render](https://render.com)

## Run it locally

You need **Node.js 20 or newer** and a **PostgreSQL** database. The easiest local database is Docker:

```bash
docker run --name servicehero-db -e POSTGRES_PASSWORD=postgres -p 5432:5432 -d postgres:16
```

A free hosted Postgres from [Supabase](https://supabase.com) or [Neon](https://neon.tech) works too.
If you install Postgres yourself, create the database with UTF-8 encoding.

1. **Get the code and install:**

   ```bash
   git clone https://github.com/rubberjoe/ServiceHeroLink-CAC.git
   cd ServiceHeroLink-CAC
   npm install
   ```

2. **Configure:** copy the example settings and fill in the two required ones.

   ```bash
   cp .env.example .env
   ```

   ```text
   DATABASE_URL="postgresql://postgres:postgres@localhost:5432/postgres"
   NEXTAUTH_SECRET="any-long-random-string"
   NEXTAUTH_URL="http://localhost:3000"
   NEXT_PUBLIC_APP_URL="http://localhost:3000"
   APP_URL="http://localhost:3000"
   ```

   Everything else in `.env.example` is optional. With no AI key, every feature still works on
   keyword rules; add `ANTHROPIC_API_KEY`, `GEMINI_API_KEY` or `OPENAI_API_KEY` to turn the AI on.

3. **Create the tables and add sample data:**

   ```bash
   npx prisma migrate deploy
   npx tsx prisma/seed.ts
   ```

   The seed prints the sample accounts and their password when it finishes. Set `SEED_PASSWORD`
   in `.env` first if you want to choose it; otherwise it's random.

4. **Start it:**

   ```bash
   npm run dev
   ```

   Open <http://localhost:3000>. Sign in with a sample account, or click **Try the demo**.

Optional: `npm run db:seed:demo` adds real DuPage County organizations and listings (built from
public information).

## Project structure

```
src/app/            Pages and API routes (Next.js App Router)
  (student)/        Student pages: dashboard, hours, growth, discover, squad...
  (org)/            Organization dashboard: listings, applicants, schedule, check-in
  admin/            Admin tools: verifying organizations, reviewing flagged listings
  api/              Server endpoints
src/lib/            Matching, AI, avoid rules, skills, growth formula, permissions
src/components/     Shared React components
prisma/             Database schema, migrations and seed scripts
scripts/            Deploy script and evaluation scripts (npm run eval:*)
evals/              Test sets for the evaluation scripts
docs/               AI details (AI.md) and deployment notes (DEPLOY.md)
```

## Testing the AI

The evaluation scripts measure each AI feature against a simple keyword baseline and only read the
database. For example `npm run eval:avoid`, `npm run eval:safety` and `npm run eval:career`. The
full list, with results so far, is in [docs/AI.md](docs/AI.md#tests-and-results) and
[evals/README.md](evals/README.md).

## Deploying

Render settings, the production URL, migrations and creating an admin are in
[docs/DEPLOY.md](docs/DEPLOY.md).

## How we built it

We came up with the idea, chose the features and the safeguards, set up the hosting, database and
AI accounts, and tested the site. Claude Code, an AI coding assistant, wrote the code from our
instructions. [AI_LOG.md](AI_LOG.md) records what it wrote and what changed afterward, because the
Congressional App Challenge asks entrants to disclose AI help.

## License

All rights reserved. Not affiliated with VolunteerMatch.org.
