# Notifications (in-app v1)

## Scope

- In-app only (no email). Rows in `notifications`.
- Recipients see only their own notifications (RLS).
- Inserts use the server **service role** helper so any workflow event can notify any member.

## Event types (v1)

| Type | When |
|------|------|
| `task_assigned` | Process launch (per task) or instance assignee change |
| `task_ready` | Upstream task completed and successor promoted to `ready` |

## API

| Method | Path |
|--------|------|
| GET | `/api/notifications` |
| GET | `/api/notifications/unread-count` |
| PATCH | `/api/notifications/[notificationId]` body `{ "read": true }` |

## UI

- `/notifications` — inbox, mark read, link to process instance when `payload.process_instance_id` is set
- Header bell shows unread count

## Template defaults

On draft tasks (`process_template_tasks`):

- `default_assignee_id` — optional; otherwise launch uses process manager
- `default_target_days` — optional; sets runtime `tasks.planned_end_at` from launch time

See [process-templates.md](./process-templates.md) and [process-instances.md](./process-instances.md).

## Migration

Apply `20260328120106_template_task_defaults_notifications_rls.sql` after prior FMS migrations.