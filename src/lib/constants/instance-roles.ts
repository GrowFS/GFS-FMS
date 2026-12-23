import type { OrganizationRole } from "@/lib/constants/org-roles";

/** Roles that can launch instances and manage task assignments. */
export const INSTANCE_MANAGER_ROLES: OrganizationRole[] = [
  "org_admin",
  "process_manager",
];