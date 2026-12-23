# My Tasks

## Behaviour

- Lists tasks where `task_assignments.assignee_id = auth.uid()` in the active organisation.
- **Start** (`ready` → `in_progress`) — sets `actual_start_at`.
- **Complete** (`in_progress` → `completed`) — sets `actual_end_at`, writes `task_status_history`, promotes pending successors to **ready** when all AND predecessors are complete.

## Assignments

New process launches assign **every task** to the selected **process manager**. Reassign on the instance detail page; see [task-assignments.md](./task-assignments.md).

## API

| Method | Path |
|--------|------|
| GET | `/api/my-tasks` |
| PATCH | `/api/my-tasks/[taskId]/status` body `{ "status": "in_progress" \| "completed" }` |

## Migration

Apply `20260328120105_employee_my_tasks_rls.sql` on Supabase for assignee UPDATE on `tasks`.

## Backfill

See commented SQL in `supabase/seed.sql` for instances launched before assignments existed.