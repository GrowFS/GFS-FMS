import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import {
  createFounderInvitationAdmin,
} from "@/lib/server/invitations";
import type {
  CreatePlatformOrganizationResult,
  PlatformOrganizationListItem,
} from "@/types";
import type { CreatePlatformOrganizationInput } from "@/lib/validations/organizations";

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export async function listPlatformOrganizationsServer(): Promise<
  PlatformOrganizationListItem[]
> {
  const supabase = await createClient();
  const { data: orgs, error } = await supabase
    .from("organizations")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  const items: PlatformOrganizationListItem[] = [];
  for (const org of orgs ?? []) {
    const { count } = await supabase
      .from("organization_members")
      .select("id", { count: "exact", head: true })
      .eq("organization_id", org.id)
      .eq("is_active", true);

    items.push({
      ...(org as PlatformOrganizationListItem),
      member_count: count ?? 0,
    });
  }

  return items;
}

export async function getPlatformOrganizationServer(
  organizationId: string,
): Promise<PlatformOrganizationListItem | null> {
  const supabase = await createClient();
  const { data: org, error } = await supabase
    .from("organizations")
    .select("*")
    .eq("id", organizationId)
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }
  if (!org) {
    return null;
  }

  const { count } = await supabase
    .from("organization_members")
    .select("id", { count: "exact", head: true })
    .eq("organization_id", org.id)
    .eq("is_active", true);

  return {
    ...(org as PlatformOrganizationListItem),
    member_count: count ?? 0,
  };
}

export async function createPlatformOrganizationServer(
  platformAdminUserId: string,
  input: CreatePlatformOrganizationInput,
): Promise<CreatePlatformOrganizationResult> {
  const supabase = await createClient();
  const founderEmail = normalizeEmail(input.founder_email);

  const { data: existingSlug } = await supabase
    .from("organizations")
    .select("id")
    .eq("slug", input.slug)
    .maybeSingle();

  if (existingSlug) {
    throw new Error("Organisation slug is already in use");
  }

  const { data: org, error: orgError } = await supabase
    .from("organizations")
    .insert({
      name: input.name.trim(),
      slug: input.slug,
      is_active: true,
    })
    .select()
    .single();

  if (orgError) {
    throw new Error(orgError.message);
  }

  const admin = createAdminClient();
  const { data: profile } = await admin
    .from("profiles")
    .select("id, email")
    .ilike("email", founderEmail)
    .maybeSingle();

  if (profile) {
    const { error: memberError } = await supabase
      .from("organization_members")
      .insert({
        organization_id: org.id,
        user_id: profile.id,
        role: "org_admin",
        is_active: true,
      });

    if (memberError) {
      throw new Error(memberError.message);
    }

    return {
      organization: {
        id: org.id,
        name: org.name,
        slug: org.slug,
        is_active: org.is_active,
        created_at: org.created_at,
        updated_at: org.updated_at,
        member_count: 1,
      },
      founder: {
        kind: "member_added",
        email: profile.email,
        user_id: profile.id,
      },
    };
  }

  const invitation = await createFounderInvitationAdmin(
    org.id,
    platformAdminUserId,
    founderEmail,
    "org_admin",
  );

  return {
    organization: {
      id: org.id,
      name: org.name,
      slug: org.slug,
      is_active: org.is_active,
      created_at: org.created_at,
      updated_at: org.updated_at,
      member_count: 0,
    },
    founder: {
      kind: "invitation_sent",
      email: founderEmail,
      invitation,
    },
  };
}