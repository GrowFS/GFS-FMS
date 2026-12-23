export const dynamic = "force-dynamic";

import { ProcessInstancesClientContent } from "@/app/(dashboard)/processes/instances/ProcessInstancesClientContent";
import { requireAuth } from "@/lib/server/auth";
import { requireActiveOrganizationId } from "@/lib/server/organization-context";
import { listProcessInstancesServer } from "@/lib/server/process-instances";

export default async function ProcessInstancesPage() {
  const user = await requireAuth();
  let initialInstances: Awaited<ReturnType<typeof listProcessInstancesServer>> =
    [];

  if (user.activeOrganizationId) {
    const orgId = requireActiveOrganizationId(user);
    initialInstances = await listProcessInstancesServer(orgId);
  }

  return (
    <ProcessInstancesClientContent
      user={user}
      initialInstances={initialInstances}
    />
  );
}