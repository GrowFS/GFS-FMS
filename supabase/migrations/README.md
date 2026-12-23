# FMS database migrations

Run **in numeric order** on the **FMS Supabase project only**.

| Order | File | Contents |
|-------|------|----------|
| 1 | `20260328120100_fms_01_extensions.sql` | `pgcrypto`, `set_updated_at()` |
| 2 | `20260328120101_fms_02_tables.sql` | All tables + profile trigger |
| 3 | `20260328120102_fms_03_rls_helpers.sql` | `is_platform_admin`, `is_org_member`, `has_org_role` |
| 4 | `20260328120103_fms_04_rls_policies.sql` | RLS enable + policies |
| 5 | `20260328120105_employee_my_tasks_rls.sql` | Assignee task updates + status history |
| 6 | `20260328120106_template_task_defaults_notifications_rls.sql` | Template default assignee/target days; notification recipient RLS |

## Supabase SQL editor

Run each file as a separate query (paste → Run). Do **not** run file 03 before file 02 — SQL helper functions reference tables that must exist first.

## If a previous one-file migration failed

The old single migration defined RLS helpers **before** `organization_members` existed (Postgres error `42P01`). If only migration **01** succeeded:

1. Run **02**, then **03**, then **04**.
2. If **02** fails because objects already exist, use a fresh FMS project or drop created objects before re-running.

## CLI

```bash
supabase db push
```

Migrations apply in filename order automatically.
