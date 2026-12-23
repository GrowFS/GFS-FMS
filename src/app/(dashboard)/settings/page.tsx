export const dynamic = "force-dynamic";

import { SettingsClientContent } from "@/app/(dashboard)/settings/SettingsClientContent";
import { requireAuth } from "@/lib/server/auth";
import { listInvitationsServer } from "@/lib/server/invitations";
import { listOrganizationMembersServer } from "@/lib/server/org-members";
import { getOrganizationServer } from "@/lib/server/organization-settings";
import { redirect } from "next/navigation";
import type { Organization } from "@/types";

export default async function SettingsPage() {
  const user = await requireAuth();
  if (user.activeRole !== "org_admin" && user.organizations.length === 0) {
    redirect("/overview");
  }

  let initialInvitations: Awaited<ReturnType<typeof listInvitationsServer>> = [];
  let initialMembers: Awaited<ReturnType<typeof listOrganizationMembersServer>> =
    [];
  let initialOrganization: Organization | null = null;
  if (user.activeOrganizationId && user.activeRole === "org_admin") {
    const orgId = user.activeOrganizationId;
    [initialInvitations, initialMembers, initialOrganization] =
      await Promise.all([
        listInvitationsServer(orgId),
        listOrganizationMembersServer(orgId, { includeInactive: true }),
        getOrganizationServer(orgId),
      ]);
  }

  return (
    <SettingsClientContent
      user={user}
      initialInvitations={initialInvitations}
      initialMembers={initialMembers}
      initialOrganization={initialOrganization}
    />
  );
}