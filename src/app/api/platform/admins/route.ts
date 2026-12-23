import { type NextRequest, NextResponse } from "next/server";

import { getSessionUser } from "@/lib/server/auth";
import {
  grantPlatformAdminServer,
  listPlatformAdminsServer,
} from "@/lib/server/platform-admins";
import { withRequestTimeout } from "@/lib/server/request-timeout";
import { grantPlatformAdminSchema } from "@/lib/validations/platform-admins";

export async function GET(request: NextRequest) {
  return withRequestTimeout(request, async (signal) => {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (!user.isPlatformAdmin) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    if (signal.aborted) {
      return NextResponse.json({ error: "Request aborted" }, { status: 408 });
    }
    try {
      const data = await listPlatformAdminsServer();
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
    if (!user.isPlatformAdmin) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    if (signal.aborted) {
      return NextResponse.json({ error: "Request aborted" }, { status: 408 });
    }
    const body: unknown = await request.json().catch(() => null);
    const parsed = grantPlatformAdminSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid input" },
        { status: 400 },
      );
    }
    try {
      const row = await grantPlatformAdminServer(parsed.data);
      return NextResponse.json(row, { status: 201 });
    } catch (e) {
      const message = e instanceof Error ? e.message : "Server error";
      const status = message.includes("already") ? 409 : 500;
      return NextResponse.json({ error: message }, { status });
    }
  });
}