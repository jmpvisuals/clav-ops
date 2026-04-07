# Clav Ops — Segment Tracker

Internal creative operations tool for tracking, organizing, and scheduling content segment ideas.

## Tech Stack

- **Next.js 14** (App Router)
- **TypeScript**
- **Tailwind CSS**
- **Supabase** (Postgres + real-time)
- **Vercel** (deployment)

## Setup

### 1. Clone and install

```bash
git clone <your-repo-url>
cd clav-ops
npm install
```

### 2. Supabase setup

1. Create a new project at [supabase.com](https://supabase.com)
2. Go to **SQL Editor** and run the contents of `scripts/schema.sql`
3. Copy your project URL and anon key from **Settings > API**

### 3. Environment variables

Create `.env.local` in the project root:

```
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
ADMIN_PASSWORD=your-chosen-password
```

### 4. Seed the database

```bash
# Make sure env vars are available
export $(cat .env.local | xargs)

# Run the seed script (pass the HTML file path)
npx ts-node scripts/seed.ts /path/to/clav_ops_final.html
```

### 5. Run locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## Deploy to Vercel

1. Push this folder to a new GitHub repo
2. Go to [vercel.com](https://vercel.com) → **New Project** → import the repo
3. Add environment variables in the Vercel dashboard:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `ADMIN_PASSWORD`
4. Click **Deploy** — live in ~2 minutes

## Features

- **View board** — anyone with the URL can see all segments
- **Edit/Add** — requires password authentication
- **Real-time** — changes sync instantly across all open tabs
- **Filter** — by status (YES/MAYBE/NO/Unset), swerve, collab/solo
- **Sort** — by status, size, date, collabs
- **Categories** — custom categories with inline creation

## Adding team members

Share the URL + admin password. That's it.
