import type { OrganizationRole } from "@/lib/constants/org-roles";
import { buildInvitationAcceptUrl } from "@/lib/invitations/invite-url";
import {
  generateInvitationToken,
  hashInvitationToken,
} from "@/lib/invitations/token";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import type { Invitation, InvitationWithLink } from "@/types";
import type { CreateInvitationInput } from "@/lib/validations/invitations";

const INVITE_TTL_DAYS = 7;

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

function invitationExpiresAt(): string {
  const d = new Date();
  d.setDate(d.getDate() + INVITE_TTL_DAYS);
  return d.toISOString();
}

export async function listInvitationsServer(
  organizationId: string,
): Promise<Invitation[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("invitations")
    .select("*")
    .eq("organization_id", organizationId)
    .is("accepted_at", null)
    .gt("expires_at", new Date().toISOString())
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  return (data ?? []) as Invitation[];
}

export async function createInvitationServer(
  organizationId: string,
  invitedByUserId: string,
  input: CreateInvitationInput,
): Promise<InvitationWithLink> {
  const email = normalizeEmail(input.email);
  const supabase = await createClient();

  const admin = createAdminClient();
  const { data: profile } = await admin
    .from("profiles")
    .select("id, email")
    .ilike("email", email)
    .maybeSingle();

  if (profile) {
    const { data: member } = await supabase
      .from("organization_members")
      .select("id")
      .eq("organization_id", organizationId)
      .eq("user_id", profile.id)
      .eq("is_active", true)
      .maybeSingle();
    if (member) {
      throw new Error("This user is already a member of the organisation");
    }
  }

  const { data: pending } = await supabase
    .from("invitations")
    .select("id")
    .eq("organization_id", organizationId)
    .ilike("email", email)
    .is("accepted_at", null)
    .gt("expires_at", new Date().toISOString())
    .maybeSingle();

  if (pending) {
    throw new Error("A pending invitation already exists for this email");
  }

  const rawToken = generateInvitationToken();
  const tokenHash = hashInvitationToken(rawToken);

  const { data: row, error } = await supabase
    .from("invitations")
    .insert({
      organization_id: organizationId,
      email,
      role: input.role,
      invited_by: invitedByUserId,
      token_hash: tokenHash,
      expires_at: invitationExpiresAt(),
    })
    .select()
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return {
    ...(row as Invitation),
    invite_url: buildInvitationAcceptUrl(rawToken),
  };
}

export async function revokeInvitationServer(
  organizationId: string,
  invitationId: string,
): Promise<void> {
  const supabase = await createClient();
  const { error } = await supabase
    .from("invitations")
    .delete()
    .eq("id", invitationId)
    .eq("organization_id", organizationId)
    .is("accepted_at", null);

  if (error) {
    throw new Error(error.message);
  }
}

export type AcceptInvitationResult = {
  organization_id: string;
  organization_name: string;
  role: OrganizationRole;
};

export async function acceptInvitationServer(
  userId: string,
  userEmail: string,
  token: string,
): Promise<AcceptInvitationResult> {
  const tokenHash = hashInvitationToken(token.trim());
  const admin = createAdminClient();

  const { data: invitation, error: iError } = await admin
    .from("invitations")
    .select("*")
    .eq("token_hash", tokenHash)
    .maybeSingle();

  if (iError) {
    throw new Error(iError.message);
  }
  if (!invitation) {
    throw new Error("Invalid or expired invitation");
  }

  const invite = invitation as Invitation;

  if (invite.accepted_at) {
    throw new Error("This invitation has already been used");
  }
  if (new Date(invite.expires_at) < new Date()) {
    throw new Error("This invitation has expired");
  }

  const inviteEmail = normalizeEmail(invite.email);
  const sessionEmail = normalizeEmail(userEmail);
  if (inviteEmail !== sessionEmail) {
    throw new Error(`Sign in as ${invite.email} to accept this invitation`);
  }

  const { data: org, error: oError } = await admin
    .from("organizations")
    .select("id, name, is_active")
    .eq("id", invite.organization_id)
    .maybeSingle();

  if (oError) {
    throw new Error(oError.message);
  }
  if (!org?.is_active) {
    throw new Error("Organisation is not active");
  }

  const { data: existing } = await admin
    .from("organization_members")
    .select("id")
    .eq("organization_id", invite.organization_id)
    .eq("user_id", userId)
    .maybeSingle();

  if (existing) {
    throw new Error("You are already a member of this organisation");
  }

  const role = invite.role as OrganizationRole;
  const { error: mError } = await admin.from("organization_members").insert({
    organization_id: invite.organization_id,
    user_id: userId,
    role,
    is_active: true,
  });

  if (mError) {
    throw new Error(mError.message);
  }

  const now = new Date().toISOString();
  const { error: uError } = await admin
    .from("invitations")
    .update({ accepted_at: now, updated_at: now })
    .eq("id", invite.id);

  if (uError) {
    throw new Error(uError.message);
  }

  return {
    organization_id: invite.organization_id,
    organization_name: org.name,
    role,
  };
}

/** Used when platform bootstraps a founder who has no account yet. */
export async function createFounderInvitationAdmin(
  organizationId: string,
  invitedByUserId: string,
  founderEmail: string,
  role: OrganizationRole = "org_admin",
): Promise<InvitationWithLink> {
  const email = normalizeEmail(founderEmail);
  const rawToken = generateInvitationToken();
  const tokenHash = hashInvitationToken(rawToken);
  const admin = createAdminClient();

  const { data: row, error } = await admin
    .from("invitations")
    .insert({
      organization_id: organizationId,
      email,
      role,
      invited_by: invitedByUserId,
      token_hash: tokenHash,
      expires_at: invitationExpiresAt(),
    })
    .select()
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return {
    ...(row as Invitation),
    invite_url: buildInvitationAcceptUrl(rawToken),
  };
}