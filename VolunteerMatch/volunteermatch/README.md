# VolunteerMatch

A complete, production-ready web application that connects students with volunteer opportunities based on interests, skills, schedule, age, and location — with a real matching algorithm that produces meaningful match percentages and explanations.

## Features

### Students
- Account creation & authentication
- Rich profile (age, ZIP, travel range, interests, skills, available days/times, preferred categories)
- Search & filter opportunities (text, category, day, distance, sort by match/distance/date/newest)
- Real match percentage + reasons for every opportunity
- Save opportunities
- Apply with custom questions
- Track application status (Submitted → Reviewing → Accepted/Rejected → Completed)
- Volunteer hours & history
- Personalized dashboard with recommendations

### Organizations
- Separate account type & dashboard
- Organization profile
- Create / edit / close opportunities
- Set spots, age requirements, skills, schedule, location, categories, application questions
- View applications with student info & match score
- Accept / reject / mark completed
- Record volunteer hours

### Matching Algorithm
Weights: Interests/Categories (25), Skills (20), Age (15), Distance (20), Days (12), Times (8).  
Produces scores like 92%, 81%, 64% with human-readable reasons (e.g. “Matches your interest in STEM”, “4.2 miles away”, “You meet the age requirement”).

## Tech Stack

- **Frontend & Backend**: Next.js 14 (App Router) + TypeScript
- **Database**: SQLite (dev) via Prisma — easily switch to PostgreSQL for production
- **Auth**: NextAuth.js (credentials provider, JWT sessions)
- **Styling**: Tailwind CSS
- **Validation**: Zod
- **Icons**: Lucide React

## Quick Start

### Prerequisites
- Node.js 18+
- npm

### 1. Install dependencies

```bash
cd volunteermatch
npm install
```

### 2. Set up environment

```bash
cp .env.example .env
# Edit .env if needed (defaults work for local SQLite)
```

### 3. Initialize database & seed sample data

```bash
npx prisma db push
npm run db:seed
```

This creates:
- 8 realistic organizations
- 12+ varied opportunities (STEM tutoring, robotics, food pantry, park cleanup, animal shelter, senior tech, library, sports, etc.)
- 3 demo students with different profiles
- Categories & skills

### 4. Run the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Demo Accounts

| Role         | Email                     | Password   |
|--------------|---------------------------|------------|
| Student      | alex@student.edu          | CHANGE_ME_student |
| Student      | jordan@student.edu        | CHANGE_ME_student |
| Student      | sam@student.edu           | CHANGE_ME_student |
| Organization | contact@techbridge.org    | CHANGE_ME_org     |
| Organization | hello@greenpath.org       | CHANGE_ME_org     |
| (others)     | see seed output           | CHANGE_ME_org     |

Alex (NY, STEM/coding focus) will get high matches on STEM tutoring & robotics.  
Jordan (SF, environment/animals) matches park cleanups & animal shelter.  
Sam (Chicago, food/seniors) matches food bank & senior tech.

## Project Structure

```
volunteermatch/
├── prisma/
│   ├── schema.prisma      # Full data model
│   └── seed.ts            # Realistic sample data
├── src/
│   ├── app/
│   │   ├── (auth)/        # Login & register
│   │   ├── (student)/     # Dashboard, profile, applications
│   │   ├── (org)/         # Org dashboard & opportunity management
│   │   ├── api/           # REST-ish API routes
│   │   ├── opportunities/ # Public browse + detail
│   │   └── page.tsx       # Landing
│   ├── components/        # UI components
│   ├── lib/
│   │   ├── auth.ts        # NextAuth config
│   │   ├── matching.ts    # Real matching algorithm
│   │   ├── prisma.ts
│   │   └── utils.ts
│   └── types/
├── .env.example
└── package.json
```

## Production Deployment

### Database
Change `DATABASE_URL` in `.env` to a PostgreSQL connection string and update `prisma/schema.prisma`:

```prisma
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}
```

Then run `npx prisma db push` (or migrate).

### Hosting
- **Vercel** (recommended): Connect repo, set env vars (`DATABASE_URL`, `NEXTAUTH_SECRET`, `NEXTAUTH_URL`), deploy.
- Generate a strong `NEXTAUTH_SECRET` (e.g. `openssl rand -base64 32`).
- Set `NEXTAUTH_URL` to your production domain.

### Environment Variables
| Variable         | Description                          |
|------------------|--------------------------------------|
| DATABASE_URL     | SQLite file or Postgres connection   |
| NEXTAUTH_SECRET  | Random 32+ char secret               |
| NEXTAUTH_URL     | Full app URL (http://localhost:3000) |

## Key Implementation Notes

- **Matching is real**: See `src/lib/matching.ts`. Scores are derived from profile vs opportunity fields — never random.
- **Location**: ZIP → approximate lat/lng lookup + Haversine. No exact student addresses exposed.
- **Persistence**: Everything lives in the database. Refresh / logout does not lose data.
- **Auth**: Credentials with bcrypt. Role-based redirects and UI.
- **Sample data** is varied by city, age, skills, days so the matching algorithm can be demonstrated immediately.

## Scripts

```bash
npm run dev          # Development server
npm run build        # Production build
npm run start        # Start production server
npm run db:push      # Sync schema
npm run db:seed      # Seed sample data
npm run db:setup     # Push + seed
```

## License

MIT — built as a complete product example.
