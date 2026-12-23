export const ORGANIZATION_ROLES = [
  "org_admin",
  "process_manager",
  "employee",
  "viewer",
] as const;

export type OrganizationRole = (typeof ORGANIZATION_ROLES)[number];

export const ORGANIZATION_ROLE_LABELS: Record<OrganizationRole, string> = {
  org_admin: "Organisation admin",
  process_manager: "Process manager",
  employee: "Employee",
  viewer: "Viewer",
};
