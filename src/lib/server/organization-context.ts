import { redirect } from "next/navigation";

import type { SessionUser } from "@/types";

export function requireActiveOrganizationId(user: SessionUser): string {
  if (!user.activeOrganizationId) {
    redirect(user.isPlatformAdmin ? "/platform" : "/overview");
  }
  return user.activeOrganizationId;
}
