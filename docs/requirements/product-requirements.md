# Product requirements (foundation snapshot)

## Purpose

FMS lets organisations define business processes, run instances, assign work, model dependencies (DAG), track schedules and delays, and notify stakeholders — without conflating templates and executions.

## Key distinctions

| Concept | Description |
|---------|-------------|
| Process template | Reusable workflow definition |
| Template version | Published snapshot; edits → new version |
| Process instance | One execution with own tasks, dates, status |
| Task template | Activity in a template version |
| Task instance | Runtime task generated from template |
| Task dependency | Precedence edge in a DAG |

## Roles

- **Platform super admin** — organisations on the platform
- **Organisation admin** — employees, departments, template publish
- **Process manager** — instances; only role for committed deadline changes
- **Employee** — assigned work, status, blockers
- **Viewer** — read-only

Organisation-level role assignments; enforce on server and in RLS.

## Workflow (target)

Sequential and parallel paths, multiple prerequisites, AND/OR logic, cross-instance links, blocked/ready detection, downstream impact, cycle prevention — data model supports DAG; engine logic ships incrementally.

## Notifications (v1 policy)

Notify on assignment, ready-to-start, deadlines, overdue, blocked, upstream delay, dependency completion, process completion. **No** auto-reassign, auto-escalation, or automatic committed deadline changes.

## Explicitly out of scope (foundation phase)

- Full workflow engine implementation
- Analytics pipelines
- Email delivery (in-app notifications table only)
- GrowFS integration or shared auth

See root README for local setup and seed instructions.
