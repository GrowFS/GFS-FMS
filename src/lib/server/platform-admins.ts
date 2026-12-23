import { createAdminClient } from "@/lib/supabase/admin";
import type { PlatformAdminListItem } from "@/types";
import type { GrantPlatformAdminInput } from "@/lib/validations/platform-admins";

export async function listPlatformAdminsServer(): Promise<PlatformAdminListItem[]> {
  const admin = createAdminClient();
  const { data: rows, error } = await admin
    .from("platform_admins")
    .select("user_id, created_at")
    .order("created_at", { ascending: true });

  if (error) {
    throw new Error(error.message);
  }

  const userIds = (rows ?? []).map((r) => r.user_id);
  if (userIds.length === 0) {
    return [];
  }

  const { data: profiles, error: pError } = await admin
    .from("profiles")
    .select("id, email, full_name")
    .in("id", userIds);

  if (pError) {
    throw new Error(pError.message);
  }

  const profileById = new Map((profiles ?? []).map((p) => [p.id, p]));

  return (rows ?? []).map((row) => {
    const profile = profileById.get(row.user_id);
    return {
      user_id: row.user_id,
      email: profile?.email ?? "",
      full_name: profile?.full_name ?? null,
      created_at: row.created_at,
    };
  });
}

export async function grantPlatformAdminServer(
  input: GrantPlatformAdminInput,
): Promise<PlatformAdminListItem> {
  const email = input.email.trim().toLowerCase();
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
      "No account found for this email. They must sign up first.",
    );
  }

  const { data: existing } = await admin
    .from("platform_admins")
    .select("user_id")
    .eq("user_id", profile.id)
    .maybeSingle();

  if (existing) {
    throw new Error("This user is already a platform admin");
  }

  const { data: row, error } = await admin
    .from("platform_admins")
    .insert({ user_id: profile.id })
    .select("user_id, created_at")
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return {
    user_id: row.user_id,
    email: profile.email,
    full_name: profile.full_name,
    created_at: row.created_at,
  };
}

export async function revokePlatformAdminServer(
  actorUserId: string,
  targetUserId: string,
): Promise<void> {
  if (actorUserId === targetUserId) {
    throw new Error("You cannot revoke your own platform admin access");
  }

  const admin = createAdminClient();
  const { count, error: cError } = await admin
    .from("platform_admins")
    .select("user_id", { count: "exact", head: true });

  if (cError) {
    throw new Error(cError.message);
  }
  if ((count ?? 0) <= 1) {
    throw new Error("Cannot remove the last platform admin");
  }

  const { error } = await admin
    .from("platform_admins")
    .delete()
    .eq("user_id", targetUserId);

  if (error) {
    throw new Error(error.message);
  }
}