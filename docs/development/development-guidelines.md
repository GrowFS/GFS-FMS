# Development guidelines

## TypeScript

- `strict` mode enabled
- No `any`; use Zod and explicit interfaces
- Domain types in `src/types/index.ts`; Supabase shapes in `src/types/database.ts`

## Environment

- Validate with `src/env.ts` (`@t3-oss/env-nextjs`)
- Use **publishable** (`NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`) in the browser; never expose `SUPABASE_SECRET_KEY`
- Local dev: `.env.development.local`; production: `.env.production.local` or Vercel env (not committed)
- `NEXT_PUBLIC_APP_URL` documents canonical URL (`https://fms.growfs.com` in production)

## Auth & sessions

- `@supabase/ssr` with middleware session refresh
- `requireAuth()` on dashboard layouts
- New FMS credentials only for testing

## Git workflow (when remote exists)

- `main` — production
- `development` — staging
- No push/deploy without explicit approval

## Commands

```bash
npm run dev
npm run lint
npm run typecheck
npm run build
```

Use `SKIP_ENV_VALIDATION=true` only for CI without secrets.

## Adding a feature

Follow [feature-implementation-patterns.md](./feature-implementation-patterns.md): migration → types → `*Server` → API → `lib/api` → UI → tests → `docs/features/{name}.md`.
