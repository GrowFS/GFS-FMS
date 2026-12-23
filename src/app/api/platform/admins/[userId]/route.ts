import { type NextRequest, NextResponse } from "next/server";

import { getSessionUser } from "@/lib/server/auth";
import { revokePlatformAdminServer } from "@/lib/server/platform-admins";
import { withRequestTimeout } from "@/lib/server/request-timeout";

type RouteParams = { params: Promise<{ userId: string }> };

export async function DELETE(request: NextRequest, { params }: RouteParams) {
  return withRequestTimeout(request, async (signal) => {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (!user.isPlatformAdmin) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    const { userId } = await params;
    if (signal.aborted) {
      return NextResponse.json({ error: "Request aborted" }, { status: 408 });
    }
    try {
      await revokePlatformAdminServer(user.id, userId);
      return NextResponse.json({ ok: true });
    } catch (e) {
      const message = e instanceof Error ? e.message : "Server error";
      const status =
        message.includes("Cannot") || message.includes("cannot") ? 409 : 500;
      return NextResponse.json({ error: message }, { status });
    }
  });
}