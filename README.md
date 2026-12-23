# FMS — Flow Management System

Independent multi-tenant SaaS for business process and workflow management.

- **Production URL (planned):** `https://fms.growfs.com`
- **Marketing / main site:** `https://growfs.com` (separate deploy)
- **Database:** Dedicated Supabase project (not GrowFS CoachingHub)

## Stack

Next.js (App Router), TypeScript (strict), Tailwind CSS, shadcn/ui, Sonner, Supabase Auth + PostgreSQL, TanStack Query, React Hook Form + Zod.

## Prerequisites

- Node.js 20+ (LTS recommended)
- npm
- Supabase project for FMS only

## Local setup

1. Copy environment variables for local development:

   ```bash
   cp .env.example .env.development.local
   ```

   For a production build on your machine, use `.env.production.local` instead (same keys, production Supabase project and `NEXT_PUBLIC_APP_URL=https://fms.growfs.com` when ready).

2. Fill in from **Supabase → Project Settings → API Keys** (publishable / secret — not legacy anon / service_role):

   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (`sb_publishable_…`, browser-safe with RLS)
   - `SUPABASE_SECRET_KEY` (`sb_secret_…`, server only)

3. Apply database migrations **in order** (four files — see `supabase/migrations/README.md`):

   - `20260328120100_fms_01_extensions.sql`
   - `20260328120101_fms_02_tables.sql`
   - `20260328120102_fms_03_rls_helpers.sql`
   - `20260328120103_fms_04_rls_policies.sql`

   Or link Supabase CLI and run `supabase db push`.

4. Configure **Authentication → URL configuration**:

   - Site URL: `http://localhost:3000`
   - Redirect URLs: `http://localhost:3000/**`

5. Install and run:

   ```bash
   npm install
   npm run dev
   ```

6. Open [http://localhost:3000](http://localhost:3000), **Sign up** with a new email (not GrowFS users).

### First platform admin (dev)

After your first signup, add yourself to `platform_admins` once (SQL in `supabase/seed.sql`).

Then either:

- **Product flow:** sign in → **Platform** → **New organisation** (founder email can be your own or another user), or
- **Legacy seed:** insert `organizations` + `organization_members` manually in SQL.

Organisation admins invite additional users from **Settings** (copy invitation link; email delivery is not configured yet). Invitees open `/invite/accept?token=...` while signed in with the invited email.

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start dev server |
| `npm run build` | Production build |
| `npm run lint` | ESLint |
| `npm run typecheck` | `tsc --noEmit` |

## Documentation

- [System architecture](docs/architecture/system-architecture.md)
- [Module structure](docs/architecture/module-structure.md)
- [Database design](docs/database/database-design.md)
- [Product requirements](docs/requirements/product-requirements.md)
- [Development guidelines](docs/development/development-guidelines.md)
- [Feature implementation patterns](docs/development/feature-implementation-patterns.md)

## Deployment (when approved)

- New GitHub repository and Vercel project
- Domain: `fms.growfs.com`
- Set production env vars on Vercel; update Supabase Auth URLs for production
