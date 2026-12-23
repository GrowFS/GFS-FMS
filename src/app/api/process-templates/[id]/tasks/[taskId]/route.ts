import { type NextRequest, NextResponse } from "next/server";

import { getSessionUser } from "@/lib/server/auth";
import { updateProcessTemplateTaskServer } from "@/lib/server/process-templates";
import { withRequestTimeout } from "@/lib/server/request-timeout";
import { updateProcessTemplateTaskSchema } from "@/lib/validations/process-templates";

type RouteParams = { params: Promise<{ id: string; taskId: string }> };

export async function PATCH(request: NextRequest, { params }: RouteParams) {
  return withRequestTimeout(request, async (signal) => {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (user.activeRole !== "org_admin") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    const organizationId = user.activeOrganizationId;
    if (!organizationId) {
      return NextResponse.json(
        { error: "No active organisation" },
        { status: 400 },
      );
    }
    const { id: templateId, taskId } = await params;
    if (signal.aborted) {
      return NextResponse.json({ error: "Request aborted" }, { status: 408 });
    }
    const body: unknown = await request.json().catch(() => null);
    const parsed = updateProcessTemplateTaskSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid input" },
        { status: 400 },
      );
    }
    if (
      parsed.data.default_assignee_id === undefined &&
      parsed.data.default_target_days === undefined
    ) {
      return NextResponse.json({ error: "No changes provided" }, { status: 400 });
    }
    try {
      const task = await updateProcessTemplateTaskServer(
        organizationId,
        templateId,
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