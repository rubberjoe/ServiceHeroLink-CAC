# Deploying ServiceHeroLink

The live site runs on [Render](https://render.com) with a PostgreSQL database.

## Production URL

**Live site:** `https://volunteermatch-mbnl.onrender.com`

Render keeps the original `volunteermatch-mbnl` address even though the service was renamed to
ServiceHeroLink. Set these on Render (**Build** and **Runtime**), then **redeploy**:

```text
NEXTAUTH_URL=https://volunteermatch-mbnl.onrender.com
NEXT_PUBLIC_APP_URL=https://volunteermatch-mbnl.onrender.com
APP_URL=https://volunteermatch-mbnl.onrender.com
NEXTAUTH_SECRET=<long random string>
DATABASE_URL=<your postgres url>
```

Verify: `GET https://volunteermatch-mbnl.onrender.com/api/health` (it reports only whether each
setting is present and the resolved hostname, never the values).

If one of the URL settings points at a different `*.onrender.com` name (such as the old
`serviceherolink.onrender.com`, which returns 404), `next.config.mjs` replaces it with the address
above, so sign-in and links still work. Fixing the setting on Render is still cleaner.

## Render settings

1. Use PostgreSQL (`provider = "postgresql"` is already set in `prisma/schema.prisma`).
2. Environment variables (set for **Build** and **Runtime**):
   - `DATABASE_URL`: Postgres connection string
   - `NEXTAUTH_SECRET`: long random string (32+ characters)
   - `NEXTAUTH_URL`: the public URL people use (a custom domain if you have one)
   - `NEXT_PUBLIC_APP_URL`: the same URL. It's built into the browser code, so changing it needs a new deploy.
   - Optional ones are listed in [`.env.example`](../.env.example).
3. **Build command:**
   ```bash
   npm install && npx prisma generate && npm run db:safe-push && npm run build
   ```
   `db:safe-push` (`scripts/db-deploy.ts`) runs `scripts/prepare-org-slugs.ts`, which fills in
   unique slugs for existing organizations, then `prisma migrate deploy`, which applies only pending
   migrations. It never drops tables or deletes rows. Don't use `prisma db push --force-reset` or
   `--accept-data-loss` on a real database.
4. **Start command:** `npm run start`

## Database migrations

Databases first created with `prisma db push` are **baselined** on the first deploy by
`scripts/db-deploy.ts`: it detects the existing `Organization` table, marks
`20250924120000_baseline` as already applied, fills in organization slugs, then runs
`prisma migrate deploy` for the rest.

## Creating an admin (no shell needed)

On Render → **Environment**, set `ADMIN_EMAIL` (your email) and `ADMIN_PASSWORD` (at least 8
characters), then redeploy. The deploy script creates that user, or promotes it, to `ADMIN`. Sign in
at `/login` and open `/admin`. Afterwards you can delete `ADMIN_PASSWORD` from Render.

## Background jobs

Set `CRON_SECRET` and call `GET /api/cron?key=<CRON_SECRET>` every 10–15 minutes (a Render Cron Job,
or a free pinger such as cron-job.org). It sends shift reminders and "help needed now" alerts.

## Push notifications (optional)

Run `npx web-push generate-vapid-keys` once and set `NEXT_PUBLIC_VAPID_PUBLIC_KEY` (Build and
Runtime), `VAPID_PRIVATE_KEY` and `VAPID_SUBJECT`. Without them, notifications still appear in the
in-app bell.
