import type { UpdateInstanceTaskInput } from "@/lib/validations/instance-tasks";
import type { AssignTaskInput } from "@/lib/validations/task-assignments";
import type { Task, TaskAssignmentSummary } from "@/types";

async function parseError(response: Response): Promise<string> {
  const data = (await response.json().catch(() => ({}))) as unknown;
  if (typeof data === "object" && data && "error" in data) {
    return String((data as { error: unknown }).error);
  }
  return `Request failed (${response.status})`;
}

export async function assignInstanceTask(
  instanceId: string,
  taskId: string,
  payload: AssignTaskInput,
): Promise<TaskAssignmentSummary> {
  const response = await fetch(
    `/api/process-instances/${instanceId}/tasks/${taskId}/assignee`,
    {
      method: "PATCH",
      credentials: "include",
      cache: "no-store",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    },
  );
  if (!response.ok) {
    throw new Error(await parseError(response));
  }
  return (await response.json()) as TaskAssignmentSummary;
}

export async function updateInstanceTaskTargetDate(
  instanceId: string,
  taskId: string,
  payload: UpdateInstanceTaskInput,
): Promise<Task> {
  const response = await fetch(
    `/api/process-instances/${instanceId}/tasks/${taskId}`,
    {
      method: "PATCH",
      credentials: "include",
      cache: "no-store",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    },
  );
  if (!response.ok) {
    throw new Error(await parseError(response));
  }
  return (await response.json()) as Task;
}