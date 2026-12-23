import { type NextRequest, NextResponse } from "next/server";

import { getSessionUser } from "@/lib/server/auth";
import { deleteTemplateDependencyServer } from "@/lib/server/template-dependencies";
import { withRequestTimeout } from "@/lib/server/request-timeout";

type RouteParams = { params: Promise<{ id: string; dependencyId: string }> };

export async function DELETE(request: NextRequest, { params }: RouteParams) {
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
    const { id: templateId, dependencyId } = await params;
    if (signal.aborted) {
      return NextResponse.json({ error: "Request aborted" }, { status: 408 });
    }
    try {
      await deleteTemplateDependencyServer(
        organizationId,
        templateId,
        dependencyId,
      );
      return NextResponse.json({ ok: true });
    } catch (e) {
      return NextResponse.json(
        { error: e instanceof Error ? e.message : "Server error" },
        { status: 500 },
      );
    }
  });
}