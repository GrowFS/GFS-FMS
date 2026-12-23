import { createClient } from "@/lib/supabase/server";
import type { Task } from "@/types";
import type { UpdateInstanceTaskInput } from "@/lib/validations/instance-tasks";

export async function updateInstanceTaskServer(
  organizationId: string,
  processInstanceId: string,
  taskId: string,
  input: UpdateInstanceTaskInput,
): Promise<Task> {
  const supabase = await createClient();
  const { data: task, error: tError } = await supabase
    .from("tasks")
    .select("id")
    .eq("id", taskId)
    .eq("process_instance_id", processInstanceId)
    .eq("organization_id", organizationId)
    .maybeSingle();

  if (tError) {
    throw new Error(tError.message);
  }
  if (!task) {
    throw new Error("Task not found");
  }

  if (input.planned_end_at === undefined) {
    throw new Error("No changes provided");
  }

  const { data, error } = await supabase
    .from("tasks")
    .update({
      planned_end_at: input.planned_end_at,
      updated_at: new Date().toISOString(),
    })
    .eq("id", taskId)
    .select("*")
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data as Task;
}