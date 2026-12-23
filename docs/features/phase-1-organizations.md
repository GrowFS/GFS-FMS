# Phase 1 — Organisations, invitations, access

## Roles (reminder)

| Layer | Storage | Capability |
|--------|---------|------------|
| Platform super admin | `platform_admins` | Create organisations (`/platform`) |
| Organisation admin | `organization_members.role = org_admin` | Invite members (`/settings`) |
| Other org roles | `organization_members` | No invite create |

There is **no** admin flag on `profiles`.

## Platform: create organisation

1. Sign in as a user in `platform_admins`.
2. Open **Platform → New organisation**.
3. Enter name, slug, **founder email**.
4. If founder already has a profile → `org_admin` membership is created.
5. Otherwise → invitation link (copy UI; email not sent yet).

API: `GET|POST /api/platform/organizations`

## Organisation admin: add or invite member

1. Active org + `org_admin` role.
2. **Settings → Add member** — email of an **existing** signed-up user + role (immediate membership).
3. **Settings → Invite member** — for users without an account; copy invitation link.

API: `GET|POST /api/organization-members` body `{ "email", "role" }` on POST.

API: `GET|POST /api/invitations`, `DELETE /api/invitations/[id]`

## Accept invitation

1. Invitee signs up or signs in with **matching email**.
2. Open link: `/invite/accept?token=...`
3. **Join organisation** → `organization_members` row + active org cookie set.

API: `POST /api/invitations/accept` body `{ "token": "..." }`

Tokens: 7-day expiry; stored as SHA-256 hash in `invitations.token_hash`.

## Dev bootstrap

- First platform admin: still one row in `platform_admins` via SQL (see `supabase/seed.sql`).
- Existing seeded orgs continue to work; new tenants should use Platform UI.