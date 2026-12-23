import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import { ACTIVE_ORGANIZATION_COOKIE } from "@/lib/constants/cookies";
import {
  ORGANIZATION_ROLES,
  type OrganizationRole,
} from "@/lib/constants/org-roles";
import { createClient } from "@/lib/supabase/server";
import type {
  Organization,
  OrganizationMember,
  Profile,
  SessionUser,
} from "@/types";

function parseOrgRole(role: string): OrganizationRole | null {
  return ORGANIZATION_ROLES.includes(role as OrganizationRole)
    ? (role as OrganizationRole)
    : null;
}

export async function getSessionUser(): Promise<SessionUser | null> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return null;
  }

  const cookieStore = await cookies();
  const activeOrgCookie = cookieStore.get(ACTIVE_ORGANIZATION_COOKIE)?.value;

  const [{ data: profile }, { data: platformAdmin }, { data: memberships }] =
    await Promise.all([
      supabase
        .from("profiles")
        .select("*")
        .eq("id", user.id)
        .maybeSingle(),
      supabase
        .from("platform_admins")
        .select("user_id")
        .eq("user_id", user.id)
        .maybeSingle(),
      supabase
        .from("organization_members")
        .select(
          "*, organization:organizations(id, name, slug, is_active, created_at, updated_at)",
        )
        .eq("user_id", user.id)
        .eq("is_active", true),
    ]);

  type MemberRow = OrganizationMember & {
    role: string;
    organization: Organization | Organization[] | null;
  };

  const organizations =
    (memberships as MemberRow[] | null)?.flatMap((row) => {
      const orgRaw = row.organization;
      const org = Array.isArray(orgRaw) ? orgRaw[0] : orgRaw;
      const role = parseOrgRole(row.role);
      if (!org?.is_active || !role) {
        return [];
      }
      const membership: OrganizationMember = {
        id: row.id,
        organization_id: row.organization_id,
        user_id: row.user_id,
        role,
        department_id: row.department_id,
        is_active: row.is_active,
        created_at: row.created_at,
        updated_at: row.updated_at,
      };
      return [{ organization: org, membership }];
    }) ?? [];

  const activeOrganizationId =
    activeOrgCookie &&
    organizations.some((o) => o.organization.id === activeOrgCookie)
      ? activeOrgCookie
      : (organizations[0]?.organization.id ?? null);

  const activeRole =
    organizations.find((o) => o.organization.id === activeOrganizationId)
      ?.membership.role ?? null;

  return {
    id: user.id,
    email: user.email ?? profile?.email ?? "",
    profile: (profile as Profile | null) ?? null,
    isPlatformAdmin: Boolean(platformAdmin),
    organizations,
    activeOrganizationId,
    activeRole,
  };
}

export async function requireAuth(): Promise<SessionUser> {
  const session = await getSessionUser();
  if (!session) {
    redirect("/login");
  }
  return session;
}

export function requireOrgRole(
  user: SessionUser,
  allowedRoles: OrganizationRole[],
): void {
  if (!user.activeRole || !allowedRoles.includes(user.activeRole)) {
    redirect("/overview");
  }
}

export async function requirePlatformAdmin(): Promise<SessionUser> {
  const user = await requireAuth();
  if (!user.isPlatformAdmin) {
    redirect("/overview");
  }
  return user;
}

export async function requireOrgMember(): Promise<SessionUser> {
  const user = await requireAuth();
  if (user.organizations.length === 0) {
    redirect(user.isPlatformAdmin ? "/platform" : "/overview");
  }
  return user;
}
