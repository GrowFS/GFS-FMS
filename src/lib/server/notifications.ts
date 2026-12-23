import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import type { NotificationType } from "@/lib/constants/notification-types";
import type { AppNotification } from "@/types";

type CreateNotificationInput = {
  organizationId: string;
  userId: string;
  type: NotificationType;
  title: string;
  body?: string | null;
  payload?: Record<string, unknown>;
};

export async function createNotificationServer(
  input: CreateNotificationInput,
): Promise<void> {
  const admin = createAdminClient();
  const { error } = await admin.from("notifications").insert({
    organization_id: input.organizationId,
    user_id: input.userId,
    type: input.type,
    title: input.title,
    body: input.body ?? null,
    payload: input.payload ?? {},
  });

  if (error) {
    console.error("createNotificationServer", error);
  }
}

export async function listNotificationsForUserServer(
  organizationId: string,
  userId: string,
  limit = 50,
): Promise<AppNotification[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("notifications")
    .select("*")
    .eq("organization_id", organizationId)
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) {
    throw new Error(error.message);
  }

  return (data ?? []) as AppNotification[];
}

export async function countUnreadNotificationsServer(
  organizationId: string,
  userId: string,
): Promise<number> {
  const supabase = await createClient();
  const { count, error } = await supabase
    .from("notifications")
    .select("id", { count: "exact", head: true })
    .eq("organization_id", organizationId)
    .eq("user_id", userId)
    .is("read_at", null);

  if (error) {
    throw new Error(error.message);
  }
  return count ?? 0;
}

export async function markNotificationReadServer(
  organizationId: string,
  userId: string,
  notificationId: string,
): Promise<AppNotification> {
  const supabase = await createClient();
  const now = new Date().toISOString();
  const { data, error } = await supabase
    .from("notifications")
    .update({ read_at: now })
    .eq("id", notificationId)
    .eq("organization_id", organizationId)
    .eq("user_id", userId)
    .select("*")
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }
  if (!data) {
    throw new Error("Notification not found");
  }
  return data as AppNotification;
}

export async function notifyTaskAssignedServer(
  organizationId: string,
  assigneeId: string,
  taskTitle: string,
  processInstanceName: string,
  taskId: string,
  processInstanceId: string,
): Promise<void> {
  await createNotificationServer({
    organizationId,
    userId: assigneeId,
    type: "task_assigned",
    title: `Assigned: ${taskTitle}`,
    body: `You were assigned "${taskTitle}" on process "${processInstanceName}".`,
    payload: { task_id: taskId, process_instance_id: processInstanceId },
  });
}

export async function notifyReadyForTaskIdsServer(
  organizationId: string,
  taskIds: string[],
): Promise<void> {
  if (taskIds.length === 0) {
    return;
  }

  const admin = createAdminClient();
  const { data: tasks, error: tError } = await admin
    .from("tasks")
    .select("id, title, process_instance_id")
    .in("id", taskIds)
    .eq("organization_id", organizationId);

  if (tError || !tasks?.length) {
    return;
  }

  const instanceIds = [...new Set(tasks.map((t) => t.process_instance_id))];
  const { data: instances } = await admin
    .from("process_instances")
    .select("id, name")
    .in("id", instanceIds);

  const instanceNameById = new Map(
    (instances ?? []).map((i) => [i.id, i.name]),
  );

  const { data: assignments } = await admin
    .from("task_assignments")
    .select("task_id, assignee_id")
    .in("task_id", taskIds)
    .eq("organization_id", organizationId)
    .eq("is_primary", true);

  const assigneeByTaskId = new Map(
    (assignments ?? []).map((a) => [a.task_id, a.assignee_id]),
  );

  for (const task of tasks) {
    const assigneeId = assigneeByTaskId.get(task.id);
    if (!assigneeId) {
      continue;
    }
    await notifyTaskReadyServer(
      organizationId,
      assigneeId,
      task.title,
      instanceNameById.get(task.process_instance_id) ?? "Process",
      task.id,
      task.process_instance_id,
    );
  }
}

export async function notifyTaskReadyServer(
  organizationId: string,
  assigneeId: string,
  taskTitle: string,
  processInstanceName: string,
  taskId: string,
  processInstanceId: string,
): Promise<void> {
  await createNotificationServer({
    organizationId,
    userId: assigneeId,
    type: "task_ready",
    title: `Ready: ${taskTitle}`,
    body: `"${taskTitle}" is ready to start on "${processInstanceName}".`,
    payload: { task_id: taskId, process_instance_id: processInstanceId },
  });
}