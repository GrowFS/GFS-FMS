# Process templates (MVP)

## Behaviour

- Organisation-scoped templates in `process_templates`.
- Creating a template inserts **version 1** as `draft` in `process_template_versions`.
- **Organisation admins** (`org_admin`) can create templates, add **draft tasks**, and **publish**.
- Publish sets current draft to `published`, then creates the next **draft** version (empty tasks).
- **Draft task dependencies** (DAG): finish-to-start + AND; cycle detection on create.
- Draft tasks support optional **default assignee** and **target (days from launch)**; copied on process launch.
- Process instances: see [process-instances.md](./process-instances.md).

## API

| Method | Path | Role |
|--------|------|------|
| GET | `/api/process-templates` | Org member |
| POST | `/api/process-templates` | `org_admin` |
| GET | `/api/process-templates/[id]` | Org member |
| POST | `/api/process-templates/[id]/tasks` | `org_admin` |
| PATCH | `/api/process-templates/[id]/tasks/[taskId]` | `org_admin` (default assignee, target days) |
| POST | `/api/process-templates/[id]/publish` | `org_admin` |
| POST | `/api/process-templates/[id]/dependencies` | `org_admin` |
| DELETE | `/api/process-templates/[id]/dependencies/[dependencyId]` | `org_admin` |

## UI

- `/processes` — list + create
- `/processes/[templateId]` — draft task builder + publish
