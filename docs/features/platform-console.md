# Platform operator console

Platform admins (`platform_admins`) use a **separate shell** under `/platform/*`. They do **not** need membership in any organisation.

## Routes

| Path | Purpose |
|------|---------|
| `/platform` | Overview metrics |
| `/platform/organizations` | Create and list tenants |
| `/platform/organizations/[orgId]` | Tenant detail (read-only) |
| `/platform/admins` | Grant/revoke platform operators |

## Tenant workspace

Users with both platform admin **and** org membership can switch:

- **Platform console** → header link **Organisation workspace** → `/overview`
- **Tenant app** → sidebar footer **Platform console** → `/platform`

Platform-only users are redirected away from the tenant `(dashboard)` routes to `/platform`.

## API

| Method | Path |
|--------|------|
| GET/POST | `/api/platform/organizations` |
| GET/POST | `/api/platform/admins` |
| DELETE | `/api/platform/admins/[userId]` |