# Feature implementation patterns (FMS)

Adapted from GrowFS CoachingHub patterns for **multi-tenant org-scoped** FMS. Do **not** use GrowFS Supabase project or `users.is_admin` flags.

## Request flow

```mermaid
flowchart LR
  Page[Server page] --> ServerFn[src/lib/server/feature.ts]
  UI[Client UI] --> ClientAPI[src/lib/api/feature.ts]
  ClientAPI --> Route[src/app/api/feature/route.ts]
  Route --> ServerFn
  ServerFn --> PG[(PostgreSQL + RLS)]
```

## Checklist

```
src/types/index.ts
supabase/migrations/*.sql
src/lib/server/{feature}.ts
src/app/api/{feature}/route.ts
src/lib/api/{feature}.ts
src/components/{feature}/
src/app/(dashboard)/{feature}/page.tsx + ClientContent
docs/features/{feature}.md
```

## Auth helpers (FMS)

| Helper | Use |
|--------|-----|
| `requireAuth()` | Authenticated session + org list |
| `requireOrgRole(user, roles)` | CEO / manager routes |
| `requirePlatformAdmin()` | `/platform` |

GrowFS `requireAdminOrFeature` maps to **org role + feature flags** when sub-module permissions are added.

## API routes

1. `withRequestTimeout`
2. `requireAuth()` → `401`
3. Validate with Zod → `400`
4. Delegate to `*Server`
5. Enforce org scope on every query (`organization_id`)

## RLS

- Membership via `is_org_member(organization_id)`
- Elevated org actions via `has_org_role(..., array['org_admin', ...])`
- Platform via `is_platform_admin()`
- Employees updating own tasks will need **additional policies** — do not rely on UI alone

## Reference tier (FMS roadmap)

| Tier | FMS example (planned) |
|------|------------------------|
| A | Departments |
| B | Invitations |
| C | Process templates |
| D | Instances, tasks, DAG engine |

Homework/Queries GrowFS files are **pattern references only** — copy structure, not schema.
