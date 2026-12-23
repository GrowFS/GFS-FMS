export const dynamic = "force-dynamic";

import { notFound } from "next/navigation";

import { ProcessInstanceDetailClient } from "@/app/(dashboard)/processes/instances/[instanceId]/ProcessInstanceDetailClient";
import { requireAuth } from "@/lib/server/auth";
import { listOrganizationMembersServer } from "@/lib/server/org-members";
import { requireActiveOrganizationId } from "@/lib/server/organization-context";
import { getProcessInstanceDetailServer } from "@/lib/server/process-instances";
import { INSTANCE_MANAGER_ROLES } from "@/lib/constants/instance-roles";
import type { OrganizationMemberListItem } from "@/types";

type PageProps = {
  params: Promise<{ instanceId: string }>;
};

export default async function ProcessInstanceDetailPage({ params }: PageProps) {
  const user = await requireAuth();
  const orgId = requireActiveOrganizationId(user);
  const { instanceId } = await params;
  const detail = await getProcessInstanceDetailServer(orgId, instanceId);
  if (!detail) {
    notFound();
  }

  let members: OrganizationMemberListItem[] = [];
  if (
    user.activeRole &&
    INSTANCE_MANAGER_ROLES.includes(user.activeRole)
  ) {
    members = await listOrganizationMembersServer(orgId);
  }

  return (
    <ProcessInstanceDetailClient
      user={user}
      detail={detail}
      members={members}
    />
  );
}