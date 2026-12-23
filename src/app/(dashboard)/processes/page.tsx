export const dynamic = "force-dynamic";

import { ProcessesClientContent } from "@/app/(dashboard)/processes/ProcessesClientContent";
import { requireAuth } from "@/lib/server/auth";
import { requireActiveOrganizationId } from "@/lib/server/organization-context";
import { listProcessTemplatesServer } from "@/lib/server/process-templates";

export default async function ProcessesPage() {
  const user = await requireAuth();
  let initialTemplates: Awaited<ReturnType<typeof listProcessTemplatesServer>> = [];

  if (user.activeOrganizationId) {
    const orgId = requireActiveOrganizationId(user);
    initialTemplates = await listProcessTemplatesServer(orgId);
  }

  return (
    <ProcessesClientContent user={user} initialTemplates={initialTemplates} />
  );
}
