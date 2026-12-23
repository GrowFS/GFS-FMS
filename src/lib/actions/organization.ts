"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";

import { ACTIVE_ORGANIZATION_COOKIE } from "@/lib/constants/cookies";
import { getSessionUser } from "@/lib/server/auth";

export async function setActiveOrganization(
  organizationId: string,
): Promise<{ error?: string }> {
  const user = await getSessionUser();
  if (!user) {
    return { error: "Not authenticated" };
  }

  const isMember = user.organizations.some(
    (o) => o.organization.id === organizationId,
  );
  if (!isMember) {
    return { error: "You are not a member of this organisation" };
  }

  const cookieStore = await cookies();
  cookieStore.set(ACTIVE_ORGANIZATION_COOKIE, organizationId, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
  });

  revalidatePath("/", "layout");
  return {};
}
