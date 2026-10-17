# ServiceHeroLink

Connect volunteers with opportunities that match their interests, skills, schedule, age, and location — with real match percentages and explanations.

**Not affiliated with VolunteerMatch.org.**


## Canonical production URL

**Production hostname (required):** `https://volunteermatch-mbnl.onrender.com`

Product name: **ServiceHeroLink**. Render keeps the original `volunteermatch-mbnl` address even though the service was renamed.

Set these on Render (**Build** and **Runtime**), then **redeploy**:

```text
NEXTAUTH_URL=https://volunteermatch-mbnl.onrender.com
NEXT_PUBLIC_APP_URL=https://volunteermatch-mbnl.onrender.com
APP_URL=https://volunteermatch-mbnl.onrender.com
NEXTAUTH_SECRET=<long random string>
DATABASE_URL=<your postgres url>
```

Verify: `GET https://volunteermatch-mbnl.onrender.com/api/health`

## Quick start (local)

```bash
npm install
cp .env.example .env
# For local SQLite: set provider to "sqlite" in prisma/schema.prisma
# and DATABASE_URL="file:./dev.db"
npx prisma db push
npm run db:seed
npm run dev
```

## Render deployment

1. Use PostgreSQL (`provider = "postgresql"` is already set in schema).
2. Env vars (set for **Build** and **Runtime** on Render):
   - `DATABASE_URL` — Postgres connection string
   - `NEXTAUTH_SECRET` — long random string (≥32 chars)
   - `NEXTAUTH_URL` — **canonical public URL** users use (custom domain preferred), e.g. `https://www.example.com` — **not** a hard-coded old service name
   - `NEXT_PUBLIC_APP_URL` — same canonical URL (embedded at **build** time; change requires redeploy)

   After changing URL env vars you **must** trigger a new deploy. Runtime-only changes do not update `NEXT_PUBLIC_*` values baked into the client bundle.

   Check config (safe): `GET /api/health` returns whether vars are set and the resolved hostname only.
3. **Build command (production with existing data):**
   ```bash
   npm install && npx prisma generate && npm run db:safe-push && npm run build
   ```
   `db:safe-push` runs:
   1. `scripts/prepare-org-slugs.ts` — backfills unique non-null slugs for existing orgs
   2. `prisma migrate deploy` — applies the idempotent migration that creates
      `Organization_slug_key` (UNIQUE) without dropping tables or deleting rows

   Do **not** use `prisma db push --force-reset` or `--accept-data-loss`.

4. Start: `npm run start`
5. Seed only on empty databases: `npx tsx prisma/seed.ts`

## Demo accounts (after seed)

| Role | Email | Password |
|------|-------|----------|
| Volunteer | alex@student.edu | CHANGE_ME_student |
| Volunteer | jordan@student.edu | CHANGE_ME_student |
| Volunteer | sam@student.edu | CHANGE_ME_student |
| Organization | contact@techbridge.org | CHANGE_ME_org |
| Volunteer (demo) | maya@student.edu, priya@student.edu, diego@student.edu, aisha@student.edu, tyler@student.edu, sofia@student.edu, ethan@student.edu, hannah@student.edu, marcus@student.edu, lena@student.edu, omar@student.edu, chloe@student.edu | CHANGE_ME_student |

The 12 demo volunteers are created from **Admin → Organizations → Add demo students** (or by setting `SEED_DEMO_STUDENTS=true` on deploy). Each is registered for the opportunities that best match their profile. They share a known password — remove them before real use.

## Try the demo (no account)

The home page and login page have a **Try the demo** button. One click signs into a ready-made
student (`/dashboard`) or organization (`/org-dashboard`) with hours, streaks, badges, thank-you notes,
a waitlist and a "help needed now" shift already filled in.

- Everything lives under one private demo organization whose opportunities use status `DEMO`, so it never
  shows in public listings, search, the map, stats or the leaderboard.
- Demo accounts can browse real opportunities but can't apply to them or file reports.
- The sandbox is wiped and rebuilt every 6 hours (code: `src/lib/demo.ts`). Set `DISABLE_DEMO=true` to turn it off.

## Engagement features

| Feature | Where |
|---|---|
| Weekly streaks + "My Year in Service" recap with a shareable story image | `/hours`, `/dashboard`, `/recap` |
| Hour goals with presets, pace projection and a suggested next shift (saved to the profile) | `/hours`, `/dashboard` |
| Discover learns from swipes (skips saved server-side, causes you like rank higher) | `/discover` |
| "Help needed now": shifts in the next 48 h with open spots | `/discover` + alerts |
| Counselor/parent read-only link with CSV export, revocable | `/hours` → `/record/<token>` |
| Post-shift 👍/👎 ratings with tags, shown as "Students say" | `/my-shifts`, org + opportunity pages |
| Shift reminders (24 h and 2 h before) | in-app bell + push |
| Waitlists with automatic promotion when someone cancels; accepted volunteers can pick open shifts | `/my-shifts`, org Schedule |
| One-tap thank-you notes from organizations | `/org-dashboard/thanks` |
| School leaderboard (opt-in, first name + last initial) | `/leaderboard`, profile |
| Skill & cause badges with skill-specific certificates | `/hours`, `/certificate?skill=…` |
| Notification bell + optional Web Push | navbar, profile |

**Background jobs:** set `CRON_SECRET` and call `GET /api/cron?key=<CRON_SECRET>` every 10–15 minutes
(Render Cron Job or a free pinger such as cron-job.org). It sends shift reminders and "help needed now" alerts.

**Push notifications (optional):** run `npx web-push generate-vapid-keys` once and set `NEXT_PUBLIC_VAPID_PUBLIC_KEY`
(Build + Runtime), `VAPID_PRIVATE_KEY` and `VAPID_SUBJECT`. Without them, everything still appears in the in-app bell.

## Matching algorithm

Weights: Interests/Categories 25%, Skills 20%, Distance 20%, Age 15%, Days 12%, Times 8%.
Distance uses ZIP centroids + Haversine. Unknown ZIPs never invent a location.

## Database migrations (production)

Production databases that were originally created with `prisma db push` are **baselined**
on first deploy via `scripts/db-deploy.ts`:

1. Detects existing `Organization` table
2. Marks `20250924120000_baseline` as already applied (does not re-create tables)
3. Runs `prepare-org-slugs.ts` to ensure unique non-null slugs
4. Runs `prisma migrate deploy` to apply only pending migrations (slug unique index)

Render build command:

```bash
npm install && npx prisma generate && npm run db:safe-push && npm run build
```


## Creating an admin (no Shell)

On Render → **Environment**, set:

- `ADMIN_EMAIL` — your email
- `ADMIN_PASSWORD` — at least 8 characters

Redeploy. The deploy script creates or promotes that user to `ADMIN`.

Then open `/login`, sign in, and go to `/admin`.

After it works, you can delete `ADMIN_PASSWORD` from Environment (optional) so the password is not kept in plain env vars.

## Demo seed data (DuPage County)

Safe, **additive** seed — does **not** delete production users/orgs/opportunities.

```bash
npm run db:seed:demo
# or
npx tsx prisma/seed-dupage-demo.ts
# or
npx prisma db seed
```

- **Students:** `*.student.seed@volunteermatch-demo.local` / `CHANGE_ME_seed_student`
- **Orgs:** `seed+{slug}@volunteermatch-demo.local` — random passwords; these are unclaimed listings (status *pending*, not verified) built from public information
- **Admin (if created):** `admin.seed@volunteermatch-demo.local` / `CHANGE_ME_seed_admin`
- Marker: descriptions contain `[DEMO SEED]`; causes may include `DEMO_SEED`

