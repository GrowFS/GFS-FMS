# Phase 2 — Organisation & employee management

## Permissions

| Capability | Org admin | Process manager |
|------------|-----------|-----------------|
| View employees / departments | Yes | Yes |
| Add/update/deactivate members | Yes | No |
| Departments CRUD | Yes | No |
| Organisation name (Settings) | Yes | No |
| Invitations | Yes | No |

## Employees (`/employees`)

- Directory with search and role filter
- Add member (existing account), edit role, department, deactivate/reactivate
- Guards: cannot deactivate self; cannot demote last org admin

## Departments (`/departments`)

- Create, rename, deactivate/reactivate departments
- Assign departments on Employees page

## Settings (`/settings`)

- Organisation display name
- Quick member list; full management on Employees
- Invitations (unchanged)

## API

| Method | Path |
|--------|------|
| GET/PATCH | `/api/organization` |
| GET/POST | `/api/organization-members` (`?includeInactive=true` org admin) |
| PATCH | `/api/organization-members/[memberId]` |
| GET/POST | `/api/departments` |
| PATCH | `/api/departments/[departmentId]` |