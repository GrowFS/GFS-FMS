import { type NextRequest, NextResponse } from "next/server";

import { ORG_MANAGEMENT_ADMIN_ROLES } from "@/lib/constants/org-management";
import { getSessionUser } from "@/lib/server/auth";
import {
  getOrganizationServer,
  updateActiveOrganizationServer,
} from "@/lib/server/organization-settings";
import { withRequestTimeout } from "@/lib/server/request-timeout";
import { updateActiveOrganizationSchema } from "@/lib/validations/organizations";

export async function GET(request: NextRequest) {
  return withRequestTimeout(request, async (signal) => {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const organizationId = user.activeOrganizationId;
    if (!organizationId) {
      return NextResponse.json(
        { error: "No active organisation" },
        { status: 400 },
      );
    }
    if (signal.aborted) {
      return NextResponse.json({ error: "Request aborted" }, { status: 408 });
    }
    try {
      const org = await getOrganizationServer(organizationId);
      if (!org) {
        return NextResponse.json({ error: "Not found" }, { status: 404 });
      }
      return NextResponse.json(org);
    } catch (e) {
      return NextResponse.json(
        { error: e instanceof Error ? e.message : "Server error" },
        { status: 500 },
      );
    }
  });
}

export async function PATCH(request: NextRequest) {
  return withRequestTimeout(request, async (signal) => {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (
      !user.activeRole ||
      !ORG_MANAGEMENT_ADMIN_ROLES.includes(user.activeRole)
    ) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    const organizationId = user.activeOrganizationId;
    if (!organizationId) {
      return NextResponse.json(
        { error: "No active organisation" },
        { status: 400 },
      );
    }
    if (signal.aborted) {
      return NextResponse.json({ error: "Request aborted" }, { status: 408 });
    }
    const body: unknown = await request.json().catch(() => null);
    const parsed = updateActiveOrganizationSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid input" },
        { status: 400 },
      );
    }
    try {
      const org = await updateActiveOrganizationServer(
        organizationId,
        parsed.data,
      );
      return NextResponse.json(org);
    } catch (e) {
      return NextResponse.json(
        { error: e instanceof Error ? e.message : "Server error" },
        { status: 500 },
      );
    }
  });
}