import { type NextRequest, NextResponse } from "next/server";

import { ORG_MANAGEMENT_ADMIN_ROLES } from "@/lib/constants/org-management";
import { getSessionUser } from "@/lib/server/auth";
import { updateDepartmentServer } from "@/lib/server/departments";
import { withRequestTimeout } from "@/lib/server/request-timeout";
import { updateDepartmentSchema } from "@/lib/validations/departments";

type RouteParams = { params: Promise<{ departmentId: string }> };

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
    const { departmentId } = await params;
    if (signal.aborted) {
      return NextResponse.json({ error: "Request aborted" }, { status: 408 });
    }
    const body: unknown = await request.json().catch(() => null);
    const parsed = updateDepartmentSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid input" },
        { status: 400 },
      );
    }
    try {
      const dept = await updateDepartmentServer(
        organizationId,
        departmentId,
        parsed.data,
      );
      return NextResponse.json(dept);
    } catch (e) {
      const message = e instanceof Error ? e.message : "Server error";
      const status = message.includes("not found")
        ? 404
        : message.includes("already")
          ? 409
          : 500;
      return NextResponse.json({ error: message }, { status });
    }
  });
}