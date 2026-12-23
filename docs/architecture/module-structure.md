# Module structure

Logical modules (independent feature boundaries):

1. Organisation management
2. User and role management
3. Department management
4. Process template management
5. Process execution management
6. Task management
7. Dependency management
8. Workflow / scheduling engine
9. Notification management
10. Employee dashboard
11. Management dashboard
12. Analytics and reporting
13. Audit logs

## Code layout

```
src/
  app/
    (auth)/           # Login, signup
    (dashboard)/      # Authenticated shell + nav
    api/              # Thin HTTP handlers (per feature)
    auth/callback/    # Supabase OAuth / email callback
  components/
    ui/               # shadcn primitives
    layout/           # Sidebar, header, org switcher
    shared/           # Cross-feature UI
  features/           # Feature modules (grow over time)
  lib/
    server/           # *Server data access & rules
    api/              # Client fetch wrappers
    supabase/         # Clients
    permissions/      # Nav + role helpers
    validations/      # Zod schemas
  hooks/
  types/
supabase/
  migrations/
docs/
```

Foundation routes under `(dashboard)/` map to modules as placeholders until feature folders absorb logic.

## Roles

| Role | Scope |
|------|--------|
| Platform super admin | `platform_admins`, all orgs |
| Organisation admin | Org settings, templates, members |
| Process manager | Instances, committed deadlines |
| Employee | Assigned tasks, progress, blockers |
| Viewer | Read-only where permitted |

Roles are per-organisation via `organization_members.role`.
