# System architecture

## Product boundary

FMS is deployed independently from GrowFS CoachingHub:

| Surface | Host | Data |
|---------|------|------|
| FMS app | `fms.growfs.com` | FMS Supabase project |
| GrowFS | `growfs.com` | Existing CoachingHub database |

No shared authentication data or database connections in v1.

## High-level diagram

```mermaid
flowchart TB
  subgraph clients
    Browser[Browser]
  end
  subgraph vercel [Vercel - FMS]
    Next[Next.js App Router]
    API[Route Handlers]
    SA[Server Actions]
    Server[src/lib/server/*]
  end
  subgraph supabase [Supabase FMS]
    Auth[Auth]
    PG[(PostgreSQL + RLS)]
  end
  Browser --> Next
  Browser --> API
  Next --> Server
  API --> Server
  SA --> Server
  Server --> PG
  Next --> Auth
  Browser --> Auth
```

## Request flow (feature work)

Mirrors GrowFS patterns:

1. **Server pages** call `requireAuth()` and `*Server` modules — no direct Supabase in pages.
2. **Client components** use `@/lib/api/*` → `/api/*` for mutations (to be added per feature).
3. **RLS** enforces tenant isolation; routes enforce product rules (roles, deadlines, template publish rights).

## Multi-tenancy

- Every business row includes `organization_id`.
- Membership and role live in `organization_members`.
- Active organisation stored in httpOnly cookie `fms_active_org_id`.
- Platform operators use `platform_admins` with separate UI under `/platform`.

## Workflow engine (planned)

Task dependencies form a **DAG** (`task_dependencies`, `process_template_dependencies`). Executions bind to a **published template version**; edits create new versions without mutating active instances.

## Notifications (planned)

Event-driven notifications only in v1 — no automatic reassignment or committed deadline changes.
