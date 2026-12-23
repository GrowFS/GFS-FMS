import { type NextRequest, NextResponse } from "next/server";

import { getSessionUser } from "@/lib/server/auth";
import { listNotificationsForUserServer } from "@/lib/server/notifications";
import { withRequestTimeout } from "@/lib/server/request-timeout";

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
      const data = await listNotificationsForUserServer(
        organizationId,
        user.id,
      );
      return NextResponse.json(data);
    } catch (e) {
      return NextResponse.json(
        { error: e instanceof Error ? e.message : "Server error" },
        { status: 500 },
      );
    }
  });
}