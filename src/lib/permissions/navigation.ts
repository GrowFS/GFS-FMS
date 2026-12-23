import type { LucideIcon } from "lucide-react";
import {
  BarChart3,
  Bell,
  Building2,
  GitBranch,
  LayoutDashboard,
  ListTodo,
  Settings,
  Users,
} from "lucide-react";

import type { OrganizationRole } from "@/lib/constants/org-roles";

export type NavItem = {
  title: string;
  href: string;
  icon: LucideIcon;
  /** Roles that can see this item; empty means all authenticated members */
  roles?: OrganizationRole[];
};

export const DASHBOARD_NAV: NavItem[] = [
  { title: "Overview", href: "/overview", icon: LayoutDashboard },
  {
    title: "Processes",
    href: "/processes",
    icon: GitBranch,
    roles: ["org_admin", "process_manager", "employee", "viewer"],
  },
  { title: "My Tasks", href: "/my-tasks", icon: ListTodo },
  {
    title: "Employees",
    href: "/employees",
    icon: Users,
    roles: ["org_admin", "process_manager"],
  },
  {
    title: "Departments",
    href: "/departments",
    icon: Building2,
    roles: ["org_admin", "process_manager"],
  },
  { title: "Notifications", href: "/notifications", icon: Bell },
  {
    title: "Analytics",
    href: "/analytics",
    icon: BarChart3,
    roles: ["org_admin", "process_manager", "viewer"],
  },
  {
    title: "Settings",
    href: "/settings",
    icon: Settings,
    roles: ["org_admin"],
  },
];

export function canAccessNavItem(
  item: NavItem,
  role: OrganizationRole | null,
): boolean {
  if (!item.roles || item.roles.length === 0) {
    return true;
  }
  if (!role) {
    return false;
  }
  return item.roles.includes(role);
}

export function filterNavForRole(
  role: OrganizationRole | null,
  _isPlatformAdmin: boolean,
): NavItem[] {
  return DASHBOARD_NAV.filter((item) => canAccessNavItem(item, role));
}
