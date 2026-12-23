import { type NextRequest, NextResponse } from "next/server";

import { getSessionUser } from "@/lib/server/auth";
import {
  launchProcessInstanceServer,
  listProcessInstancesServer,
} from "@/lib/server/process-instances";
import { withRequestTimeout } from "@/lib/server/request-timeout";
import { launchProcessInstanceSchema } from "@/lib/validations/process-instances";

import { INSTANCE_MANAGER_ROLES } from "@/lib/constants/instance-roles";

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
      const data = await listProcessInstancesServer(organizationId);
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
    if (signal.aborted) {
      return NextResponse.json({ error: "Request aborted" }, { status: 408 });
    }
    const body: unknown = await request.json().catch(() => null);
    const parsed = launchProcessInstanceSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid input" },
        { status: 400 },
      );
    }
    try {
      const detail = await launchProcessInstanceServer(
        organizationId,
        user.id,
        parsed.data,
      );
      return NextResponse.json(detail, { status: 201 });
    } catch (e) {
      const message = e instanceof Error ? e.message : "Server error";
      const status = message.includes("published") ? 409 : 500;
      return NextResponse.json({ error: message }, { status });
    }
  });
}