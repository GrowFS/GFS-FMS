import type { UpdateMyTaskStatusInput } from "@/lib/validations/my-tasks";
import type { MyTaskListItem } from "@/lib/server/my-tasks";

async function parseError(response: Response): Promise<string> {
  const data = (await response.json().catch(() => ({}))) as unknown;
  if (typeof data === "object" && data && "error" in data) {
    return String((data as { error: unknown }).error);
  }
  return `Request failed (${response.status})`;
}

export async function fetchMyTasks(): Promise<MyTaskListItem[]> {
  const response = await fetch("/api/my-tasks", {
    credentials: "include",
    cache: "no-store",
  });
  if (!response.ok) {
    throw new Error(await parseError(response));
  }
  return (await response.json()) as MyTaskListItem[];
}

export async function updateMyTaskStatus(
  taskId: string,
  payload: UpdateMyTaskStatusInput,
): Promise<MyTaskListItem> {
  const response = await fetch(`/api/my-tasks/${taskId}/status`, {
    method: "PATCH",
    credentials: "include",
    cache: "no-store",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!response.ok) {
    throw new Error(await parseError(response));
  }
  return (await response.json()) as MyTaskListItem;
}