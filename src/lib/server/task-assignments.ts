import { notifyTaskAssignedServer } from "@/lib/server/notifications";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import type { TaskAssignmentSummary } from "@/types";
import type { AssignTaskInput } from "@/lib/validations/task-assignments";

export async function getTaskAssignmentsForTasksServer(
  organizationId: string,
  taskIds: string[],
): Promise<Map<string, TaskAssignmentSummary>> {
  if (taskIds.length === 0) {
    return new Map();
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("task_assignments")
    .select("task_id, assignee_id, is_primary")
    .eq("organization_id", organizationId)
    .in("task_id", taskIds)
    .eq("is_primary", true);

  if (error) {
    throw new Error(error.message);
  }

  const rows = data ?? [];
  const assigneeIds = [...new Set(rows.map((r) => r.assignee_id))];
  const profileById = new Map<
    string,
    { id: string; email: string; full_name: string | null }
  >();
  if (assigneeIds.length > 0) {
    const admin = createAdminClient();
    const { data: profiles } = await admin
      .from("profiles")
      .select("id, email, full_name")
      .in("id", assigneeIds);
    for (const p of profiles ?? []) {
      profileById.set(p.id, p);
    }
  }

  const map = new Map<string, TaskAssignmentSummary>();
  for (const row of rows) {
    const profile = profileById.get(row.assignee_id);
    map.set(row.task_id, {
      task_id: row.task_id,
      assignee_id: row.assignee_id,
      assignee_email: profile?.email ?? "",
      assignee_name: profile?.full_name ?? null,
    });
  }
  return map;
}

async function assertOrgMember(
  organizationId: string,
  userId: string,
): Promise<void> {
  const admin = createAdminClient();
  const { data, error } = await admin
    .from("organization_members")
    .select("id")
    .eq("organization_id", organizationId)
    .eq("user_id", userId)
    .eq("is_active", true)
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }
  if (!data) {
    throw new Error("Assignee must be an active member of the organisation");
  }
}

export async function assignTaskServer(
  organizationId: string,
  assignedByUserId: string,
  taskId: string,
  input: AssignTaskInput,
  processInstanceId?: string,
): Promise<TaskAssignmentSummary> {
  const supabase = await createClient();
  const { data: task, error: tError } = await supabase
    .from("tasks")
    .select("id, organization_id, process_instance_id, title")
    .eq("id", taskId)
    .eq("organization_id", organizationId)
    .maybeSingle();

  if (tError) {
    throw new Error(tError.message);
  }
  if (!task) {
    throw new Error("Task not found");
  }
  if (processInstanceId && task.process_instance_id !== processInstanceId) {
    throw new Error("Task not found");
  }

  await assertOrgMember(organizationId, input.assignee_id);

  const { error: delError } = await supabase
    .from("task_assignments")
    .delete()
    .eq("organization_id", organizationId)
    .eq("task_id", taskId);

  if (delError) {
    throw new Error(delError.message);
  }

  const { error: insError } = await supabase.from("task_assignments").insert({
    organization_id: organizationId,
    task_id: taskId,
    assignee_id: input.assignee_id,
    assigned_by: assignedByUserId,
    is_primary: true,
  });

  if (insError) {
    throw new Error(insError.message);
  }

  const admin = createAdminClient();
  const { data: profile } = await admin
    .from("profiles")
    .select("email, full_name")
    .eq("id", input.assignee_id)
    .maybeSingle();

  const { data: instance } = await supabase
    .from("process_instances")
    .select("name")
    .eq("id", task.process_instance_id)
    .eq("organization_id", organizationId)
    .maybeSingle();

  await notifyTaskAssignedServer(
    organizationId,
    input.assignee_id,
    task.title,
    instance?.name ?? "Process",
    taskId,
    task.process_instance_id,
  );

  return {
    task_id: taskId,
    assignee_id: input.assignee_id,
    assignee_email: profile?.email ?? "",
    assignee_name: profile?.full_name ?? null,
  };
}