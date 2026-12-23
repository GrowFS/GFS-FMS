import { type NextRequest, NextResponse } from "next/server";

import { getSessionUser } from "@/lib/server/auth";
import { markNotificationReadServer } from "@/lib/server/notifications";
import { withRequestTimeout } from "@/lib/server/request-timeout";
import { markNotificationReadSchema } from "@/lib/validations/notifications";

type RouteParams = { params: Promise<{ notificationId: string }> };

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
    const { notificationId } = await params;
    if (signal.aborted) {
      return NextResponse.json({ error: "Request aborted" }, { status: 408 });
    }
    const body: unknown = await request.json().catch(() => null);
    const parsed = markNotificationReadSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid input" },
        { status: 400 },
      );
    }
    try {
      const item = await markNotificationReadServer(
        organizationId,
        user.id,
        notificationId,
      );
      return NextResponse.json(item);
    } catch (e) {
      const message = e instanceof Error ? e.message : "Server error";
      const status = message.includes("not found") ? 404 : 500;
      return NextResponse.json({ error: message }, { status });
    }
  });
}