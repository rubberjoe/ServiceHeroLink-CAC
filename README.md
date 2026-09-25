# ServePath

Connect volunteers with opportunities that match their interests, skills, schedule, age, and location — with real match percentages and explanations.

**Not affiliated with VolunteerMatch.org.**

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
2. Env vars:
   - `DATABASE_URL` — your Postgres connection string
   - `NEXTAUTH_SECRET` — long random string
   - `NEXTAUTH_URL` — https://your-app.onrender.com
3. **Build command (important for existing databases):**
   ```bash
   npm install && npx prisma generate && npm run db:safe-push && npm run build
   ```
   `db:safe-push` backfills unique `Organization.slug` values for any existing
   rows *before* Prisma applies the `@unique` constraint. It never resets or
   deletes data. Do **not** use `--force-reset` or blind `--accept-data-loss`.
4. Start: `npm run start`
5. Seed only on empty databases: `npx tsx prisma/seed.ts`

## Demo accounts (after seed)

| Role | Email | Password |
|------|-------|----------|
| Volunteer | alex@student.edu | CHANGE_ME_student |
| Volunteer | jordan@student.edu | CHANGE_ME_student |
| Volunteer | sam@student.edu | CHANGE_ME_student |
| Organization | contact@techbridge.org | CHANGE_ME_org |

## Matching algorithm

Weights: Interests/Categories 25%, Skills 20%, Distance 20%, Age 15%, Days 12%, Times 8%.
Distance uses ZIP centroids + Haversine. Unknown ZIPs never invent a location.
