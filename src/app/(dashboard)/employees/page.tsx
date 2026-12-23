export const dynamic = "force-dynamic";

import { EmployeesClientContent } from "@/app/(dashboard)/employees/EmployeesClientContent";
import { ORG_MANAGEMENT_ADMIN_ROLES } from "@/lib/constants/org-management";
import { requireAuth } from "@/lib/server/auth";
import { listDepartmentsServer } from "@/lib/server/departments";
import { listOrganizationMembersServer } from "@/lib/server/org-members";
import { requireActiveOrganizationId } from "@/lib/server/organization-context";
import { redirect } from "next/navigation";

export default async function EmployeesPage() {
  const user = await requireAuth();
  if (!user.activeOrganizationId) {
    return (
      <EmployeesClientContent
        user={user}
        initialMembers={[]}
        departments={[]}
        canAdmin={false}
      />
    );
  }

  const role = user.activeRole;
  if (
    role !== "org_admin" &&
    role !== "process_manager"
  ) {
    redirect("/overview");
  }

  const orgId = requireActiveOrganizationId(user);
  const canAdmin =
    role !== null && ORG_MANAGEMENT_ADMIN_ROLES.includes(role);

  const [initialMembers, departments] = await Promise.all([
    listOrganizationMembersServer(orgId, { includeInactive: canAdmin }),
    listDepartmentsServer(orgId, true),
  ]);

  return (
    <EmployeesClientContent
      user={user}
      initialMembers={initialMembers}
      departments={departments.filter((d) => d.is_active)}
      canAdmin={canAdmin}
    />
  );
}