import { type NextRequest, NextResponse } from "next/server";

import { INSTANCE_MANAGER_ROLES } from "@/lib/constants/instance-roles";
import {
  ORG_MANAGEMENT_ADMIN_ROLES,
  ORG_MANAGEMENT_VIEW_ROLES,
} from "@/lib/constants/org-management";
import { getSessionUser } from "@/lib/server/auth";
import {
  addOrganizationMemberServer,
  listOrganizationMembersServer,
} from "@/lib/server/org-members";
import { withRequestTimeout } from "@/lib/server/request-timeout";
import { addOrganizationMemberSchema } from "@/lib/validations/org-member-schemas";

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
    const canViewProcess = user.activeRole
      ? INSTANCE_MANAGER_ROLES.includes(user.activeRole)
      : false;
    const canViewOrg = user.activeRole
      ? ORG_MANAGEMENT_VIEW_ROLES.includes(user.activeRole)
      : false;
    if (!canViewProcess && !canViewOrg) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    const includeInactive =
      request.nextUrl.searchParams.get("includeInactive") === "true" &&
      user.activeRole !== null &&
      ORG_MANAGEMENT_ADMIN_ROLES.includes(user.activeRole);
    try {
      const data = await listOrganizationMembersServer(organizationId, {
        includeInactive,
      });
      return NextResponse.json(data);
    } catch (e) {
      return NextResponse.json(
        { error: e instanceof Error ? e.message : "Server error" },
        { status: 500 },
      );
    }
  });
}

export async function POST(request: NextRequest) {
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
    const parsed = addOrganizationMemberSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid input" },
        { status: 400 },
      );
    }
    try {
      const member = await addOrganizationMemberServer(
        organizationId,
        parsed.data,
      );
      return NextResponse.json(member, { status: 201 });
    } catch (e) {
      const message = e instanceof Error ? e.message : "Server error";
      const status =
        message.includes("already") ||
        message.includes("No account") ||
        message.includes("sign up")
          ? 409
          : 500;
      return NextResponse.json({ error: message }, { status });
    }
  });
}