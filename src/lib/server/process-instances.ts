import { notifyTaskAssignedServer } from "@/lib/server/notifications";
import { getTaskAssignmentsForTasksServer } from "@/lib/server/task-assignments";
import { createClient } from "@/lib/supabase/server";
import { computeInitialTaskStatus } from "@/lib/workflow/task-readiness";
import type {
  InstanceTask,
  ProcessInstance,
  ProcessInstanceDetail,
  ProcessInstanceListItem,
  PublishedTemplateVersion,
  Task,
  TaskDependency,
} from "@/types";
import type { LaunchProcessInstanceInput } from "@/lib/validations/process-instances";

export async function listPublishedVersionsServer(
  organizationId: string,
  templateId?: string,
): Promise<PublishedTemplateVersion[]> {
  const supabase = await createClient();
  let versionQuery = supabase
    .from("process_template_versions")
    .select("id, process_template_id, version_number, published_at")
    .eq("organization_id", organizationId)
    .eq("status", "published")
    .order("published_at", { ascending: false });

  if (templateId) {
    versionQuery = versionQuery.eq("process_template_id", templateId);
  }

  const { data: versions, error } = await versionQuery;
  if (error) {
    throw new Error(error.message);
  }
  if (!versions?.length) {
    return [];
  }

  const templateIds = [...new Set(versions.map((v) => v.process_template_id))];
  const { data: templates } = await supabase
    .from("process_templates")
    .select("id, name")
    .in("id", templateIds);

  const nameById = new Map((templates ?? []).map((t) => [t.id, t.name]));

  const results: PublishedTemplateVersion[] = [];
  for (const v of versions) {
    const { count } = await supabase
      .from("process_template_tasks")
      .select("id", { count: "exact", head: true })
      .eq("process_template_version_id", v.id);

    results.push({
      id: v.id,
      process_template_id: v.process_template_id,
      template_name: nameById.get(v.process_template_id) ?? "Template",
      version_number: v.version_number,
      published_at: v.published_at,
      task_count: count ?? 0,
    });
  }

  return results;
}

export async function listProcessInstancesServer(
  organizationId: string,
): Promise<ProcessInstanceListItem[]> {
  const supabase = await createClient();
  const { data: instances, error } = await supabase
    .from("process_instances")
    .select("*")
    .eq("organization_id", organizationId)
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(error.message);
  }
  if (!instances?.length) {
    return [];
  }

  const versionIds = [...new Set(instances.map((i) => i.process_template_version_id))];
  const { data: versions } = await supabase
    .from("process_template_versions")
    .select("id, version_number, process_template_id")
    .in("id", versionIds);

  const templateIds = [...new Set((versions ?? []).map((v) => v.process_template_id))];
  const { data: templates } = await supabase
    .from("process_templates")
    .select("id, name")
    .in("id", templateIds);

  const nameByTemplateId = new Map((templates ?? []).map((t) => [t.id, t.name]));
  const versionMeta = new Map(
    (versions ?? []).map((v) => [
      v.id,
      {
        version_number: v.version_number,
        template_name: nameByTemplateId.get(v.process_template_id) ?? null,
      },
    ]),
  );

  const items: ProcessInstanceListItem[] = [];
  for (const row of instances) {
    const { count } = await supabase
      .from("tasks")
      .select("id", { count: "exact", head: true })
      .eq("process_instance_id", row.id);

    const meta = versionMeta.get(row.process_template_version_id);
    items.push({
      ...(row as ProcessInstance),
      template_name: meta?.template_name ?? null,
      version_number: meta?.version_number ?? null,
      task_count: count ?? 0,
    });
  }

  return items;
}

export async function getProcessInstanceDetailServer(
  organizationId: string,
  instanceId: string,
): Promise<ProcessInstanceDetail | null> {
  const supabase = await createClient();
  const { data: instance, error } = await supabase
    .from("process_instances")
    .select("*")
    .eq("id", instanceId)
    .eq("organization_id", organizationId)
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }
  if (!instance) {
    return null;
  }

  const { data: version } = await supabase
    .from("process_template_versions")
    .select("version_number, process_template_id")
    .eq("id", instance.process_template_version_id)
    .maybeSingle();

  let templateName: string | null = null;
  if (version) {
    const { data: template } = await supabase
      .from("process_templates")
      .select("name")
      .eq("id", version.process_template_id)
      .maybeSingle();
    templateName = template?.name ?? null;
  }

  const [{ data: tasks }, { data: deps }] = await Promise.all([
    supabase
      .from("tasks")
      .select("*")
      .eq("process_instance_id", instanceId)
      .eq("organization_id", organizationId)
      .order("created_at", { ascending: true }),
    supabase
      .from("task_dependencies")
      .select("*")
      .eq("process_instance_id", instanceId)
      .eq("organization_id", organizationId),
  ]);

  const taskRows = (tasks ?? []) as Task[];
  const assignmentByTask = await getTaskAssignmentsForTasksServer(
    organizationId,
    taskRows.map((t) => t.id),
  );

  const instanceTasks: InstanceTask[] = taskRows.map((task) => ({
    ...task,
    assignment: assignmentByTask.get(task.id) ?? null,
  }));

  return {
    ...(instance as ProcessInstance),
    template_name: templateName,
    version_number: version?.version_number ?? null,
    tasks: instanceTasks,
    task_dependencies: (deps ?? []) as TaskDependency[],
  };
}

export async function launchProcessInstanceServer(
  organizationId: string,
  userId: string,
  input: LaunchProcessInstanceInput,
): Promise<ProcessInstanceDetail> {
  const supabase = await createClient();

  const { data: version, error: vError } = await supabase
    .from("process_template_versions")
    .select("id, process_template_id, version_number, status")
    .eq("id", input.process_template_version_id)
    .eq("organization_id", organizationId)
    .maybeSingle();

  if (vError) {
    throw new Error(vError.message);
  }
  if (!version || version.status !== "published") {
    throw new Error("Only a published template version can be launched");
  }

  const { data: templateTasks, error: tError } = await supabase
    .from("process_template_tasks")
    .select("*")
    .eq("process_template_version_id", version.id)
    .eq("organization_id", organizationId)
    .order("sort_order", { ascending: true });

  if (tError) {
    throw new Error(tError.message);
  }
  if (!templateTasks?.length) {
    throw new Error("Published version has no tasks");
  }

  const { data: templateDeps, error: dError } = await supabase
    .from("process_template_dependencies")
    .select("*")
    .eq("process_template_version_id", version.id)
    .eq("organization_id", organizationId);

  if (dError) {
    throw new Error(dError.message);
  }

  const now = new Date().toISOString();
  const processManagerId = input.process_manager_id ?? userId;

  const { data: instance, error: iError } = await supabase
    .from("process_instances")
    .insert({
      organization_id: organizationId,
      process_template_version_id: version.id,
      name: input.name,
      status: "active",
      process_manager_id: processManagerId,
      actual_start_at: now,
      created_by: userId,
    })
    .select()
    .single();

  if (iError) {
    console.error("launchProcessInstanceServer instance", iError);
    throw new Error(iError.message);
  }

  const templateToRuntime = new Map<string, string>();
  const launchAt = new Date();
  const taskRows = templateTasks.map((tt) => {
    const targetDays = (tt as { default_target_days?: number | null })
      .default_target_days;
    const plannedEnd =
      targetDays != null && targetDays >= 0
        ? new Date(
            launchAt.getTime() + targetDays * 24 * 60 * 60 * 1000,
          ).toISOString()
        : null;
    return {
      organization_id: organizationId,
      process_instance_id: instance.id,
      process_template_task_id: tt.id,
      title: tt.title,
      description: tt.description,
      estimated_effort_hours: tt.estimated_effort_hours,
      planned_start_at: launchAt.toISOString(),
      planned_end_at: plannedEnd,
      status: "pending" as const,
      is_blocked: false,
    };
  });

  const { data: insertedTasks, error: insError } = await supabase
    .from("tasks")
    .insert(taskRows)
    .select();

  if (insError) {
    throw new Error(insError.message);
  }

  for (const t of insertedTasks ?? []) {
    if (t.process_template_task_id) {
      templateToRuntime.set(t.process_template_task_id, t.id);
    }
  }

  const runtimeTaskIds = (insertedTasks ?? []).map((t) => t.id);
  const statusByTask = computeInitialTaskStatus(
    runtimeTaskIds,
    (templateDeps ?? []).map((d) => ({
      predecessor_task_id: d.predecessor_task_id,
      successor_task_id: d.successor_task_id,
    })),
    templateToRuntime,
  );

  for (const task of insertedTasks ?? []) {
    const status = statusByTask.get(task.id) ?? "ready";
    const { error: upError } = await supabase
      .from("tasks")
      .update({ status })
      .eq("id", task.id);
    if (upError) {
      throw new Error(upError.message);
    }
  }

  const templateAssigneeByTemplateTaskId = new Map(
    templateTasks.map((tt) => [
      tt.id,
      (tt as { default_assignee_id?: string | null }).default_assignee_id ??
        null,
    ]),
  );

  const assignmentRows = (insertedTasks ?? []).map((task) => {
    const templateAssignee = task.process_template_task_id
      ? templateAssigneeByTemplateTaskId.get(task.process_template_task_id)
      : null;
    return {
      organization_id: organizationId,
      task_id: task.id,
      assignee_id: templateAssignee ?? processManagerId,
      assigned_by: userId,
      is_primary: true,
    };
  });

  const { error: assignError } = await supabase
    .from("task_assignments")
    .insert(assignmentRows);

  if (assignError) {
    throw new Error(assignError.message);
  }

  if (templateDeps?.length) {
    const depRows = templateDeps.map((d) => {
      const predecessor_task_id = templateToRuntime.get(d.predecessor_task_id);
      const successor_task_id = templateToRuntime.get(d.successor_task_id);
      if (!predecessor_task_id || !successor_task_id) {
        throw new Error("Failed to map template dependencies to runtime tasks");
      }
      return {
        organization_id: organizationId,
        process_instance_id: instance.id,
        predecessor_task_id,
        successor_task_id,
        dependency_type: d.dependency_type,
        logic_type: d.logic_type,
      };
    });

    const { error: depError } = await supabase
      .from("task_dependencies")
      .insert(depRows);

    if (depError) {
      throw new Error(depError.message);
    }
  }

  const detail = await getProcessInstanceDetailServer(organizationId, instance.id);
  if (!detail) {
    throw new Error("Failed to load launched instance");
  }

  for (const task of detail.tasks) {
    if (task.assignment?.assignee_id) {
      await notifyTaskAssignedServer(
        organizationId,
        task.assignment.assignee_id,
        task.title,
        detail.name,
        task.id,
        detail.id,
      );
    }
  }

  return detail;
}