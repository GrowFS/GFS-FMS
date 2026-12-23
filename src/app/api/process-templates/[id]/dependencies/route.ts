import { type NextRequest, NextResponse } from "next/server";

import { getSessionUser } from "@/lib/server/auth";
import { createTemplateDependencyServer } from "@/lib/server/template-dependencies";
import { withRequestTimeout } from "@/lib/server/request-timeout";
import { createTemplateDependencySchema } from "@/lib/validations/template-dependencies";

type RouteParams = { params: Promise<{ id: string }> };

export async function POST(request: NextRequest, { params }: RouteParams) {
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
    const { id: templateId } = await params;
    if (signal.aborted) {
      return NextResponse.json({ error: "Request aborted" }, { status: 408 });
    }
    const body: unknown = await request.json().catch(() => null);
    const parsed = createTemplateDependencySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid input" },
        { status: 400 },
      );
    }
    try {
      const dep = await createTemplateDependencyServer(
        organizationId,
        templateId,
        parsed.data,
      );
      return NextResponse.json(dep, { status: 201 });
    } catch (e) {
      const message = e instanceof Error ? e.message : "Server error";
      const status =
        message.includes("circular") ||
        message.includes("already exists") ||
        message.includes("not on the current draft")
          ? 409
          : 500;
      return NextResponse.json({ error: message }, { status });
    }
  });
}