import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import type { OrganizationMemberListItem } from "@/types";
import type {
  AddOrganizationMemberInput,
  UpdateOrganizationMemberInput,
} from "@/lib/validations/org-member-schemas";

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

type ListMembersOptions = {
  includeInactive?: boolean;
};

export async function listOrganizationMembersServer(
  organizationId: string,
  options?: ListMembersOptions,
): Promise<OrganizationMemberListItem[]> {
  const supabase = await createClient();
  let query = supabase
    .from("organization_members")
    .select(
      "id, organization_id, user_id, role, department_id, is_active, created_at, profile:profiles(email, full_name), department:departments(id, name)",
    )
    .eq("organization_id", organizationId)
    .order("created_at", { ascending: true });

  if (!options?.includeInactive) {
    query = query.eq("is_active", true);
  }

  const { data, error } = await query;
  if (error) {
    throw new Error(error.message);
  }

  type Row = {
    id: string;
    organization_id: string;
    user_id: string;
    role: string;
    department_id: string | null;
    is_active: boolean;
    created_at: string;
    profile:
      | { email: string; full_name: string | null }
      | { email: string; full_name: string | null }[]
      | null;
    department:
      | { id: string; name: string }
      | { id: string; name: string }[]
      | null;
  };

  return ((data ?? []) as Row[]).map((row) => {
    const profileRaw = row.profile;
    const profile = Array.isArray(profileRaw) ? profileRaw[0] : profileRaw;
    const deptRaw = row.department;
    const dept = Array.isArray(deptRaw) ? deptRaw[0] : deptRaw;
    return {
      id: row.id,
      organization_id: row.organization_id,
      user_id: row.user_id,
      role: row.role as OrganizationMemberListItem["role"],
      department_id: row.department_id,
      department_name: dept?.name ?? null,
      is_active: row.is_active,
      created_at: row.created_at,
      email: profile?.email ?? "",
      full_name: profile?.full_name ?? null,
    };
  });
}

export async function addOrganizationMemberServer(
  organizationId: string,
  input: AddOrganizationMemberInput,
): Promise<OrganizationMemberListItem> {
  const email = normalizeEmail(input.email);
  const admin = createAdminClient();
  const { data: profile, error: pError } = await admin
    .from("profiles")
    .select("id, email, full_name")
    .ilike("email", email)
    .maybeSingle();

  if (pError) {
    throw new Error(pError.message);
  }
  if (!profile) {
    throw new Error(
      "No account found for this email. They must sign up first, or use an invitation link.",
    );
  }

  const supabase = await createClient();
  const { data: existing } = await supabase
    .from("organization_members")
    .select("id, is_active")
    .eq("organization_id", organizationId)
    .eq("user_id", profile.id)
    .maybeSingle();

  if (existing?.is_active) {
    throw new Error("This user is already a member of the organisation");
  }

  if (existing && !existing.is_active) {
    const { error: uError } = await supabase
      .from("organization_members")
      .update({
        role: input.role,
        is_active: true,
        updated_at: new Date().toISOString(),
      })
      .eq("id", existing.id);

    if (uError) {
      throw new Error(uError.message);
    }

    const members = await listOrganizationMembersServer(organizationId, {
      includeInactive: true,
    });
    const found = members.find((m) => m.user_id === profile.id);
    if (!found) {
      throw new Error("Failed to reload member");
    }
    return found;
  }

  const { data: row, error: iError } = await supabase
    .from("organization_members")
    .insert({
      organization_id: organizationId,
      user_id: profile.id,
      role: input.role,
      is_active: true,
    })
    .select("id, organization_id, user_id, role, department_id, is_active, created_at")
    .single();

  if (iError) {
    throw new Error(iError.message);
  }

  return {
    id: row.id,
    organization_id: row.organization_id,
    user_id: row.user_id,
    role: row.role as OrganizationMemberListItem["role"],
    department_id: row.department_id,
    department_name: null,
    is_active: row.is_active,
    created_at: row.created_at,
    email: profile.email,
    full_name: profile.full_name,
  };
}

async function assertDepartmentInOrg(
  organizationId: string,
  departmentId: string | null,
): Promise<void> {
  if (departmentId === null) {
    return;
  }
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("departments")
    .select("id")
    .eq("id", departmentId)
    .eq("organization_id", organizationId)
    .eq("is_active", true)
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }
  if (!data) {
    throw new Error("Department not found in this organisation");
  }
}

export async function updateOrganizationMemberServer(
  organizationId: string,
  memberId: string,
  actorUserId: string,
  input: UpdateOrganizationMemberInput,
): Promise<OrganizationMemberListItem> {
  const supabase = await createClient();
  const { data: member, error: mError } = await supabase
    .from("organization_members")
    .select("id, user_id, role, is_active")
    .eq("id", memberId)
    .eq("organization_id", organizationId)
    .maybeSingle();

  if (mError) {
    throw new Error(mError.message);
  }
  if (!member) {
    throw new Error("Member not found");
  }

  if (input.is_active === false && member.user_id === actorUserId) {
    throw new Error("You cannot deactivate your own membership");
  }

  if (
    input.role !== undefined &&
    input.role !== "org_admin" &&
    member.role === "org_admin" &&
    member.is_active
  ) {
    const { count, error: cError } = await supabase
      .from("organization_members")
      .select("id", { count: "exact", head: true })
      .eq("organization_id", organizationId)
      .eq("role", "org_admin")
      .eq("is_active", true);

    if (cError) {
      throw new Error(cError.message);
    }
    if ((count ?? 0) <= 1) {
      throw new Error("Cannot remove the last organisation admin");
    }
  }

  if (input.department_id !== undefined) {
    await assertDepartmentInOrg(organizationId, input.department_id);
  }

  const patch: {
    role?: string;
    department_id?: string | null;
    is_active?: boolean;
    updated_at: string;
  } = { updated_at: new Date().toISOString() };

  if (input.role !== undefined) {
    patch.role = input.role;
  }
  if (input.department_id !== undefined) {
    patch.department_id = input.department_id;
  }
  if (input.is_active !== undefined) {
    patch.is_active = input.is_active;
  }

  const { error: uError } = await supabase
    .from("organization_members")
    .update(patch)
    .eq("id", memberId);

  if (uError) {
    throw new Error(uError.message);
  }

  const members = await listOrganizationMembersServer(organizationId, {
    includeInactive: true,
  });
  const updated = members.find((m) => m.id === memberId);
  if (!updated) {
    throw new Error("Failed to reload member");
  }
  return updated;
}