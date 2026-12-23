# Database design

## Conventions

- Primary keys: `uuid` default `gen_random_uuid()`
- Tenant key: `organization_id` on all org-owned tables
- Soft delete: `is_active` on organisations, departments, templates (where applicable)
- Timestamps: `created_at`, `updated_at` (trigger on core tables)
- Profile id = `auth.users.id`

## Core entities

### Organisation and access

- `organizations` — tenant root
- `profiles` — user display data; created on auth signup
- `organization_members` — role per org
- `departments`
- `invitations` — pending joins
- `platform_admins` — FMS platform operators

### Process definitions

- `process_templates` — reusable definition
- `process_template_versions` — immutable published versions
- `process_template_tasks` — task templates within a version
- `process_template_dependencies` — DAG edges at template level

### Execution

- `process_instances` — run of a version; separate baseline vs forecast vs actual timestamps
- `process_instance_links` — cross-instance relationships
- `tasks` — task instances; `committed_deadline_at` distinct from planned/forecast
- `task_dependencies` — DAG at runtime
- `task_assignments`, `task_status_history`, `task_time_logs`, `task_blockers`, `task_comments`

### System

- `notifications`, `notification_preferences`
- `process_events` — event bus persistence
- `audit_logs`

## Scheduling fields (tasks & processes)

Kept separate as specified:

- Planned (baseline): `planned_*`
- Forecast: `forecast_*` (must not overwrite baseline)
- Actual: `actual_*`
- Effort: `estimated_effort_hours`, `actual_effort_hours`
- Committed deadline (tasks): `committed_deadline_at` — Process Manager only (application rule)

## RLS strategy

Helper functions:

- `is_platform_admin()`
- `is_org_member(org_id)`
- `has_org_role(org_id, roles[])`

Default pattern: **SELECT** if member of `organization_id`; **mutations** for `org_admin` and `process_manager` on operational tables (refine per feature for employees updating own tasks).

Policies are defined in `supabase/migrations/20260328120103_fms_04_rls_policies.sql` (run all four migrations in order). Refine INSERT/UPDATE per table when employee self-service ships.

## Migrations

All schema changes via `supabase/migrations/*.sql`. Do not edit production via undocumented SQL.

After applying migrations, regenerate types:

```bash
npx supabase gen types typescript --project-id <ref> > src/types/database.ts
```
