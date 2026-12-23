export const dynamic = "force-dynamic";

import { MyTasksClientContent } from "@/app/(dashboard)/my-tasks/MyTasksClientContent";
import { requireAuth } from "@/lib/server/auth";
import { listMyTasksServer } from "@/lib/server/my-tasks";
import { requireActiveOrganizationId } from "@/lib/server/organization-context";

export default async function MyTasksPage() {
  const user = await requireAuth();
  let initialTasks: Awaited<ReturnType<typeof listMyTasksServer>> = [];

  if (user.activeOrganizationId) {
    const orgId = requireActiveOrganizationId(user);
    initialTasks = await listMyTasksServer(orgId, user.id);
  }

  return <MyTasksClientContent user={user} initialTasks={initialTasks} />;
}