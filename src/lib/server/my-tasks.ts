import { notifyReadyForTaskIdsServer } from "@/lib/server/notifications";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { computeTasksToPromote } from "@/lib/workflow/promote-successors";
import type { Task, TaskDependency, TaskStatus } from "@/types";
import type { UpdateMyTaskStatusInput } from "@/lib/validations/my-tasks";

export type MyTaskListItem = Task & {
  process_instance_name: string;
  process_template_name: string | null;
};

function assertTransition(from: TaskStatus, to: TaskStatus): void {
  if (from === "ready" && to === "in_progress") {
    return;
  }
  if (from === "in_progress" && to === "completed") {
    return;
  }
  throw new Error(`Cannot change status from ${from} to ${to}`);
}

export async function listMyTasksServer(
  organizationId: string,
  userId: string,
): Promise<MyTaskListItem[]> {
  const supabase = await createClient();
  const { data: assignments, error } = await supabase
    .from("task_assignments")
    .select("task_id")
    .eq("organization_id", organizationId)
    .eq("assignee_id", userId);

  if (error) {
    throw new Error(error.message);
  }

  const taskIds = [...new Set((assignments ?? []).map((a) => a.task_id))];
  if (taskIds.length === 0) {
    return [];
  }

  const { data: tasks, error: tError } = await supabase
    .from("tasks")
    .select("*")
    .in("id", taskIds)
    .eq("organization_id", organizationId);

  if (tError) {
    throw new Error(tError.message);
  }

  const instanceIds = [
    ...new Set((tasks ?? []).map((t) => t.process_instance_id)),
  ];

  const { data: instances } = await supabase
    .from("process_instances")
    .select("id, name, process_template_version_id")
    .in("id", instanceIds);

  const versionIds = [
    ...new Set((instances ?? []).map((i) => i.process_template_version_id)),
  ];
  const { data: versions } = await supabase
    .from("process_template_versions")
    .select("id, process_template_id")
    .in("id", versionIds);
  const templateIds = [
    ...new Set((versions ?? []).map((v) => v.process_template_id)),
  ];
  const { data: templates } = await supabase
    .from("process_templates")
    .select("id, name")
    .in("id", templateIds);

  const instanceNameById = new Map(
    (instances ?? []).map((i) => [i.id, i.name]),
  );
  const versionById = new Map((versions ?? []).map((v) => [v.id, v]));
  const templateNameById = new Map(
    (templates ?? []).map((t) => [t.id, t.name]),
  );

  const items: MyTaskListItem[] = (tasks ?? []).map((task) => {
    const instance = (instances ?? []).find(
      (i) => i.id === task.process_instance_id,
    );
    const version = instance
      ? versionById.get(instance.process_template_version_id)
      : undefined;
    const templateName = version
      ? (templateNameById.get(version.process_template_id) ?? null)
      : null;

    return {
      ...(task as Task),
      process_instance_name:
        instanceNameById.get(task.process_instance_id) ?? "Process",
      process_template_name: templateName,
    };
  });

  const order: Record<TaskStatus, number> = {
    ready: 0,
    in_progress: 1,
    pending: 2,
    blocked: 3,
    completed: 4,
    cancelled: 5,
  };

  return items.sort(
    (a, b) => (order[a.status as TaskStatus] ?? 9) - (order[b.status as TaskStatus] ?? 9),
  );
}

export async function updateMyTaskStatusServer(
  organizationId: string,
  userId: string,
  taskId: string,
  input: UpdateMyTaskStatusInput,
): Promise<MyTaskListItem> {
  const supabase = await createClient();

  const { data: assignment, error: aError } = await supabase
    .from("task_assignments")
    .select("id")
    .eq("task_id", taskId)
    .eq("assignee_id", userId)
    .eq("organization_id", organizationId)
    .maybeSingle();

  if (aError) {
    throw new Error(aError.message);
  }
  if (!assignment) {
    throw new Error("You are not assigned to this task");
  }

  const { data: task, error: tError } = await supabase
    .from("tasks")
    .select("*")
    .eq("id", taskId)
    .eq("organization_id", organizationId)
    .maybeSingle();

  if (tError) {
    throw new Error(tError.message);
  }
  if (!task) {
    throw new Error("Task not found");
  }

  const fromStatus = task.status as TaskStatus;
  const toStatus = input.status as TaskStatus;
  assertTransition(fromStatus, toStatus);

  const now = new Date().toISOString();
  const patch: {
    status: TaskStatus;
    actual_start_at?: string;
    actual_end_at?: string;
  } = { status: toStatus };

  if (toStatus === "in_progress" && !task.actual_start_at) {
    patch.actual_start_at = now;
  }
  if (toStatus === "completed") {
    patch.actual_end_at = now;
  }

  const { error: uError } = await supabase
    .from("tasks")
    .update(patch)
    .eq("id", taskId);

  if (uError) {
    throw new Error(uError.message);
  }

  const { error: hError } = await supabase.from("task_status_history").insert({
    organization_id: organizationId,
    task_id: taskId,
    from_status: fromStatus,
    to_status: toStatus,
    changed_by: userId,
  });

  if (hError) {
    throw new Error(hError.message);
  }

  if (toStatus === "completed") {
    const promotedIds = await promoteSuccessorsServer(
      organizationId,
      task.process_instance_id,
      taskId,
    );
    await notifyReadyForTaskIdsServer(organizationId, promotedIds);
  }

  const list = await listMyTasksServer(organizationId, userId);
  const found = list.find((t) => t.id === taskId);
  if (!found) {
    throw new Error("Failed to reload task");
  }
  return found;
}

async function promoteSuccessorsServer(
  organizationId: string,
  processInstanceId: string,
  completedTaskId: string,
): Promise<string[]> {
  const admin = createAdminClient();
  const [{ data: tasks }, { data: dependencies }] = await Promise.all([
    admin
      .from("tasks")
      .select("*")
      .eq("process_instance_id", processInstanceId)
      .eq("organization_id", organizationId),
    admin
      .from("task_dependencies")
      .select("*")
      .eq("process_instance_id", processInstanceId)
      .eq("organization_id", organizationId),
  ]);

  if (!tasks?.length) {
    return [];
  }

  const toPromote = computeTasksToPromote(
    tasks as Task[],
    (dependencies ?? []) as TaskDependency[],
    completedTaskId,
  );

  for (const id of toPromote) {
    const { error } = await admin
      .from("tasks")
      .update({ status: "ready" })
      .eq("id", id)
      .eq("organization_id", organizationId);
    if (error) {
      throw new Error(error.message);
    }
  }

  return toPromote;
}