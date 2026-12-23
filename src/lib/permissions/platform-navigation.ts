import type { LucideIcon } from "lucide-react";
import { Building2, LayoutDashboard, Shield } from "lucide-react";

export type PlatformNavItem = {
  title: string;
  href: string;
  icon: LucideIcon;
};

export const PLATFORM_NAV: PlatformNavItem[] = [
  { title: "Overview", href: "/platform", icon: LayoutDashboard },
  {
    title: "Organisations",
    href: "/platform/organizations",
    icon: Building2,
  },
  {
    title: "Platform admins",
    href: "/platform/admins",
    icon: Shield,
  },
];