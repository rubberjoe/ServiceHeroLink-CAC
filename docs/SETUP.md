# Running ServiceHeroLink on your own computer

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

2. **Configure:** copy the example settings and fill them in.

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

## Tech stack

- [Next.js 14](https://nextjs.org/) (App Router), React, TypeScript and Tailwind CSS
- PostgreSQL with [Prisma](https://www.prisma.io/)
- [NextAuth](https://next-auth.js.org/) for sign-in
- AI: Claude, Gemini or OpenAI (whichever key you set) for reading text and flyer photos, and the
  open `all-MiniLM-L6-v2` model, run on our own server, for matching by meaning
- Hosted on [Render](https://render.com)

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
docs/               AI details (AI.md), deployment notes (DEPLOY.md) and this file
```

## Testing the AI

The evaluation scripts measure each AI feature against a simple keyword baseline and only read the
database, for example `npm run eval:avoid`, `npm run eval:safety` and `npm run eval:career`. The
full list, with results so far, is in [AI.md](AI.md#tests-and-results) and
[evals/README.md](../evals/README.md).

## Deploying

Render settings, the production URL, migrations and creating an admin are in
[DEPLOY.md](DEPLOY.md).
