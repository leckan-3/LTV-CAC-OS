# LTV:CAC Operating System

A SaaS app to calculate, simulate, and optimize unit economics (LTV:CAC). Built with Next.js, Auth.js, Prisma, and Stripe.

## Features

- **User accounts** — Sign up, sign in (credentials)
- **Calculator** — Business inputs, dashboard metrics, sensitivity analysis, Monte Carlo simulation, recommendations, export (text report, print, CSV)
- **Scenarios** — Save and load named scenarios; list on dashboard
- **Billing** — Free tier (3 scenarios), Pro (50 scenarios); Stripe Checkout and Customer Portal
- **Teams** — Create teams, invite by email, save scenarios to a team (shared with members)

## Setup

### 1. Supabase (database)

1. Go to [supabase.com](https://supabase.com) and create a project.
2. In the dashboard: **Project Settings** → **Database**.
3. Copy the **Connection string** → **URI** and replace `[YOUR-PASSWORD]` with your database password.
4. You need two URLs:
   - **Transaction pooler** (port **6543**) — use this for `DATABASE_URL` (add `?pgbouncer=true` at the end).
   - **Direct** (port **5432**) — use this for `DIRECT_URL` (for migrations).

   Example (replace `[PROJECT-REF]`, `[YOUR-PASSWORD]`, `[REGION]`):

   ```env
   DATABASE_URL="postgresql://postgres.[PROJECT-REF]:[YOUR-PASSWORD]@aws-0-[REGION].pooler.supabase.com:6543/postgres?pgbouncer=true"
   DIRECT_URL="postgresql://postgres:[YOUR-PASSWORD]@db.[PROJECT-REF].supabase.co:5432/postgres"
   ```

   Or use the **Connection string** panel: choose "Transaction" for the first (add `?pgbouncer=true`) and "Session" or "Direct" for the second.

   **Using another Postgres (e.g. Neon, local)?** Set both `DATABASE_URL` and `DIRECT_URL`; you can use the same connection string for both if you’re not using a pooler.

### 2. Environment

Copy `.env.example` to `.env.local` and set:

- `DATABASE_URL` and `DIRECT_URL` from Supabase (see above).
- `AUTH_SECRET` — run `openssl rand -base64 32` and paste the result.
- Optional (billing): `STRIPE_SECRET_KEY`, `STRIPE_PRO_PRICE_ID`, `STRIPE_WEBHOOK_SECRET`.

### 3. Database migrations

```bash
npm run db:migrate
```

If you see **"Can't reach database server"**, **"Authentication query failed"**, or **"Circuit breaker open"**:

1. **Unban your IP** — Supabase may have banned it after failed attempts. In the dashboard: **Project Settings** → **Database** → scroll to **Network Bans**. If your IP is listed, remove it.
2. **Wait 5–10 minutes** so the pooler circuit breaker resets.
3. **(Optional) Use a dedicated Prisma user** — In **SQL Editor**, run the script `prisma/supabase-create-prisma-user.sql` (set a simple password, letters+numbers only). Then in `.env.local` set:
   - `DATABASE_URL="postgresql://prisma.ttiwasuipelqwftbdahf:YOUR_PRISMA_PASSWORD@aws-1-eu-central-1.pooler.supabase.com:5432/postgres?pgbouncer=true&connect_timeout=30&sslmode=require"`
   - `DIRECT_URL="postgresql://prisma.ttiwasuipelqwftbdahf:YOUR_PRISMA_PASSWORD@aws-1-eu-central-1.pooler.supabase.com:5432/postgres?connect_timeout=30&sslmode=require"`
   (Replace `ttiwasuipelqwftbdahf` with your project ref if different.)
4. If migrations still fail, try applying the schema without migration history: `npm run db:push`.

### 4. Run

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Sign up, then use the dashboard to create scenarios and open the calculator.

### 5. Stripe (optional)

1. Create a Stripe account and a Product with a Price (e.g. “Pro” monthly).
2. Set `STRIPE_SECRET_KEY` and `STRIPE_PRO_PRICE_ID` (the Price ID).
3. For webhooks (subscription updates), add endpoint `https://your-domain/api/billing/webhook` and set `STRIPE_WEBHOOK_SECRET`.

## Project structure

- `app/` — Next.js App Router: pages (/, /login, /signup, /dashboard, /calculator), API routes (auth, scenarios, billing, teams)
- `components/` — Calculator UI, ScenarioList, BillingSection, TeamsSection, Charts
- `lib/` — calc logic, db (Prisma), auth config, limits, stripe
- `prisma/schema.prisma` — User, Account, Session, Scenario, Subscription, Team, TeamMember

## License

Private.
