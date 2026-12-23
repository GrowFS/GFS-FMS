import { type NextRequest, NextResponse } from "next/server";

import { getSessionUser } from "@/lib/server/auth";
import { updateMyTaskStatusServer } from "@/lib/server/my-tasks";
import { withRequestTimeout } from "@/lib/server/request-timeout";
import { updateMyTaskStatusSchema } from "@/lib/validations/my-tasks";

type RouteParams = { params: Promise<{ taskId: string }> };

export async function PATCH(request: NextRequest, { params }: RouteParams) {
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
    const { taskId } = await params;
    if (signal.aborted) {
      return NextResponse.json({ error: "Request aborted" }, { status: 408 });
    }
    const body: unknown = await request.json().catch(() => null);
    const parsed = updateMyTaskStatusSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid input" },
        { status: 400 },
      );
    }
    try {
      const task = await updateMyTaskStatusServer(
        organizationId,
        user.id,
        taskId,
        parsed.data,
      );
      return NextResponse.json(task);
    } catch (e) {
      const message = e instanceof Error ? e.message : "Server error";
      const status =
        message.includes("not assigned") ||
        message.includes("Cannot change status")
          ? 409
          : 500;
      return NextResponse.json({ error: message }, { status });
    }
  });
}