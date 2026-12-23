# Task assignments (workflow)

## Behaviour

- On **launch**, every runtime task gets a primary `task_assignments` row for the selected **process manager**.
- **My Tasks** lists only tasks where `assignee_id = auth.uid()`.
- **Org admin** and **process manager** can reassign any task on an instance detail page.
- Assignee must be an **active organisation member**.

## Launch

Processes → Instances → **Launch process** → choose **Process manager** (defaults to you). All tasks assign to that user until reassigned.

## Instance detail

`/processes/instances/[id]` — change assignee per task → **Save**. Updates `task_assignments` (replaces previous primary assignee).

## API

| Method | Path | Role |
|--------|------|------|
| GET | `/api/organization-members` | `org_admin`, `process_manager` (member picker) |
| PATCH | `/api/process-instances/[id]/tasks/[taskId]/assignee` | `org_admin`, `process_manager` body `{ "assignee_id": "uuid" }` |

## Later

- Template-level default assignees per task
- Bulk assign / change process manager on active instance