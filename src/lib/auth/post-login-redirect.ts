import type { SessionUser } from "@/types";

/** Default landing route after auth when no explicit `next` is provided. */
export function resolveDefaultAppPath(user: SessionUser): string {
  if (user.isPlatformAdmin && user.organizations.length === 0) {
    return "/platform";
  }
  return "/overview";
}

export function isPlatformConsoleOnlyUser(user: SessionUser): boolean {
  return user.isPlatformAdmin && user.organizations.length === 0;
}