# Process instances

## Launch

- From **Processes → Instances → Launch process**
- Requires a **published** template version with at least one task
- Copies template tasks → `tasks` and template dependencies → `task_dependencies`
- Instance status: `active`, `actual_start_at` set
- Initial task status: **ready** if no predecessors, else **pending**

## Permissions

| Action | Roles |
|--------|--------|
| List / view | Org member (RLS) |
| Launch | `org_admin`, `process_manager` |

## API

| Method | Path |
|--------|------|
| GET | `/api/process-instances` |
| POST | `/api/process-instances` |
| GET | `/api/process-instances/[id]` |
| GET | `/api/process-instances/published-versions?templateId=` |

## UI

- `/processes/instances` — list + launch
- `/processes/instances/[instanceId]` — detail (tasks + deps)

## Assignments

See [task-assignments.md](./task-assignments.md). Launch picks process manager; per-task reassignment on instance detail.

## My Tasks

Assignees use Start/Complete on `/my-tasks`; completing promotes successors when dependencies allow.