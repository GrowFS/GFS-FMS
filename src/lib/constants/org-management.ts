import type { OrganizationRole } from "@/lib/constants/org-roles";

/** Can view employee directory and departments. */
export const ORG_MANAGEMENT_VIEW_ROLES: OrganizationRole[] = [
  "org_admin",
  "process_manager",
];

/** Can change members, departments, and organisation settings. */
export const ORG_MANAGEMENT_ADMIN_ROLES: OrganizationRole[] = ["org_admin"];