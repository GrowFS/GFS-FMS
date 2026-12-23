export const dynamic = "force-dynamic";

import { notFound } from "next/navigation";

import { ProcessTemplateBuilderClient } from "@/app/(dashboard)/processes/[templateId]/ProcessTemplateBuilderClient";
import { requireAuth } from "@/lib/server/auth";
import { requireActiveOrganizationId } from "@/lib/server/organization-context";
import { listOrganizationMembersServer } from "@/lib/server/org-members";
import { getProcessTemplateDetailServer } from "@/lib/server/process-templates";

type PageProps = {
  params: Promise<{ templateId: string }>;
};

export default async function ProcessTemplateBuilderPage({ params }: PageProps) {
  const user = await requireAuth();
  const orgId = requireActiveOrganizationId(user);
  const { templateId } = await params;
  const [detail, members] = await Promise.all([
    getProcessTemplateDetailServer(orgId, templateId),
    listOrganizationMembersServer(orgId),
  ]);
  if (!detail) {
    notFound();
  }

  const syncKey = [
    ...detail.versions.map((v) => `${v.id}:${v.status}`),
    detail.draft_tasks.length,
    detail.draft_dependencies.length,
  ].join(",");

  return (
    <ProcessTemplateBuilderClient
      key={syncKey}
      user={user}
      initialDetail={detail}
      members={members}
    />
  );
}
