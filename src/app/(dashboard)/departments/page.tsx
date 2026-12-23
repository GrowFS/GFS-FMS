export const dynamic = "force-dynamic";

import { DepartmentsClientContent } from "@/app/(dashboard)/departments/DepartmentsClientContent";
import { ORG_MANAGEMENT_ADMIN_ROLES } from "@/lib/constants/org-management";
import { requireAuth } from "@/lib/server/auth";
import { listDepartmentsServer } from "@/lib/server/departments";
import { requireActiveOrganizationId } from "@/lib/server/organization-context";
import { redirect } from "next/navigation";

export default async function DepartmentsPage() {
  const user = await requireAuth();
  const role = user.activeRole;
  if (role !== "org_admin" && role !== "process_manager") {
    redirect("/overview");
  }

  const canAdmin =
    role !== null && ORG_MANAGEMENT_ADMIN_ROLES.includes(role);

  let initialDepartments: Awaited<ReturnType<typeof listDepartmentsServer>> =
    [];
  if (user.activeOrganizationId) {
    const orgId = requireActiveOrganizationId(user);
    initialDepartments = await listDepartmentsServer(orgId, !canAdmin);
  }

  return (
    <DepartmentsClientContent
      user={user}
      initialDepartments={initialDepartments}
      canAdmin={canAdmin}
    />
  );
}