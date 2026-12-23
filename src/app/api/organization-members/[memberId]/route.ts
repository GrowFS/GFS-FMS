import { type NextRequest, NextResponse } from "next/server";

import { ORG_MANAGEMENT_ADMIN_ROLES } from "@/lib/constants/org-management";
import { getSessionUser } from "@/lib/server/auth";
import { withRequestTimeout } from "@/lib/server/request-timeout";
import { updateOrganizationMemberSchema } from "@/lib/validations/org-member-schemas";
import { updateOrganizationMemberServer } from "@/lib/server/org-members";

type RouteParams = { params: Promise<{ memberId: string }> };

export async function PATCH(request: NextRequest, { params }: RouteParams) {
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
    const { memberId } = await params;
    if (signal.aborted) {
      return NextResponse.json({ error: "Request aborted" }, { status: 408 });
    }
    const body: unknown = await request.json().catch(() => null);
    const parsed = updateOrganizationMemberSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid input" },
        { status: 400 },
      );
    }
    if (
      parsed.data.role === undefined &&
      parsed.data.department_id === undefined &&
      parsed.data.is_active === undefined
    ) {
      return NextResponse.json({ error: "No changes provided" }, { status: 400 });
    }
    try {
      const member = await updateOrganizationMemberServer(
        organizationId,
        memberId,
        user.id,
        parsed.data,
      );
      return NextResponse.json(member);
    } catch (e) {
      const message = e instanceof Error ? e.message : "Server error";
      const status =
        message.includes("not found") ||
        message.includes("Cannot") ||
        message.includes("cannot")
          ? 409
          : 500;
      return NextResponse.json({ error: message }, { status });
    }
  });
}