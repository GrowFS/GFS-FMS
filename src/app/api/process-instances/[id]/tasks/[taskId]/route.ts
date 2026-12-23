import { type NextRequest, NextResponse } from "next/server";

import { INSTANCE_MANAGER_ROLES } from "@/lib/constants/instance-roles";
import { getSessionUser } from "@/lib/server/auth";
import { updateInstanceTaskServer } from "@/lib/server/instance-tasks";
import { withRequestTimeout } from "@/lib/server/request-timeout";
import { updateInstanceTaskSchema } from "@/lib/validations/instance-tasks";

type RouteParams = {
  params: Promise<{ id: string; taskId: string }>;
};

export async function PATCH(request: NextRequest, { params }: RouteParams) {
  return withRequestTimeout(request, async (signal) => {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (
      !user.activeRole ||
      !INSTANCE_MANAGER_ROLES.includes(user.activeRole)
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
    const { id: instanceId, taskId } = await params;
    if (signal.aborted) {
      return NextResponse.json({ error: "Request aborted" }, { status: 408 });
    }
    const body: unknown = await request.json().catch(() => null);
    const parsed = updateInstanceTaskSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid input" },
        { status: 400 },
      );
    }
    try {
      const task = await updateInstanceTaskServer(
        organizationId,
        instanceId,
        taskId,
        parsed.data,
      );
      return NextResponse.json(task);
    } catch (e) {
      const message = e instanceof Error ? e.message : "Server error";
      const status = message.includes("not found") ? 404 : 500;
      return NextResponse.json({ error: message }, { status });
    }
  });
}