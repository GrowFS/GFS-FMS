import { type NextRequest, NextResponse } from "next/server";

import { getSessionUser } from "@/lib/server/auth";
import { acceptInvitationServer } from "@/lib/server/invitations";
import { withRequestTimeout } from "@/lib/server/request-timeout";
import { acceptInvitationSchema } from "@/lib/validations/invitations";

export async function POST(request: NextRequest) {
  return withRequestTimeout(request, async (signal) => {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (signal.aborted) {
      return NextResponse.json({ error: "Request aborted" }, { status: 408 });
    }
    const body: unknown = await request.json().catch(() => null);
    const parsed = acceptInvitationSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid input" },
        { status: 400 },
      );
    }
    try {
      const result = await acceptInvitationServer(
        user.id,
        user.email,
        parsed.data.token,
      );
      return NextResponse.json(result);
    } catch (e) {
      const message = e instanceof Error ? e.message : "Server error";
      const status =
        message.includes("Invalid") ||
        message.includes("expired") ||
        message.includes("Sign in as") ||
        message.includes("already")
          ? 409
          : 500;
      return NextResponse.json({ error: message }, { status });
    }
  });
}