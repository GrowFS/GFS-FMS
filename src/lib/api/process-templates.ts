import type { CreateTemplateDependencyInput } from "@/lib/validations/template-dependencies";
import type {
  ProcessTemplateCreate,
  ProcessTemplateDependency,
  ProcessTemplateDetail,
  ProcessTemplateListItem,
  ProcessTemplateTask,
  ProcessTemplateTaskCreate,
} from "@/types";

async function parseError(response: Response): Promise<string> {
  const data = (await response.json().catch(() => ({}))) as unknown;
  if (typeof data === "object" && data && "error" in data) {
    return String((data as { error: unknown }).error);
  }
  return `Request failed (${response.status})`;
}

export async function fetchProcessTemplates(): Promise<ProcessTemplateListItem[]> {
  const response = await fetch("/api/process-templates", {
    credentials: "include",
    cache: "no-store",
  });
  if (!response.ok) {
    throw new Error(await parseError(response));
  }
  return (await response.json()) as ProcessTemplateListItem[];
}

export async function createProcessTemplate(
  payload: ProcessTemplateCreate,
): Promise<ProcessTemplateListItem> {
  const response = await fetch("/api/process-templates", {
    method: "POST",
    credentials: "include",
    cache: "no-store",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!response.ok) {
    throw new Error(await parseError(response));
  }
  return (await response.json()) as ProcessTemplateListItem;
}

export async function fetchProcessTemplateDetail(
  templateId: string,
): Promise<ProcessTemplateDetail> {
  const response = await fetch(`/api/process-templates/${templateId}`, {
    credentials: "include",
    cache: "no-store",
  });
  if (!response.ok) {
    throw new Error(await parseError(response));
  }
  return (await response.json()) as ProcessTemplateDetail;
}

export async function updateProcessTemplateTask(
  templateId: string,
  taskId: string,
  payload: {
    default_assignee_id?: string | null;
    default_target_days?: number | null;
  },
): Promise<ProcessTemplateTask> {
  const response = await fetch(
    `/api/process-templates/${templateId}/tasks/${taskId}`,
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
  return (await response.json()) as ProcessTemplateTask;
}

export async function addProcessTemplateTask(
  templateId: string,
  payload: ProcessTemplateTaskCreate,
): Promise<ProcessTemplateTask> {
  const response = await fetch(`/api/process-templates/${templateId}/tasks`, {
    method: "POST",
    credentials: "include",
    cache: "no-store",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!response.ok) {
    throw new Error(await parseError(response));
  }
  return (await response.json()) as ProcessTemplateTask;
}

export async function createTemplateDependency(
  templateId: string,
  payload: CreateTemplateDependencyInput,
): Promise<ProcessTemplateDependency> {
  const response = await fetch(`/api/process-templates/${templateId}/dependencies`, {
    method: "POST",
    credentials: "include",
    cache: "no-store",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!response.ok) {
    throw new Error(await parseError(response));
  }
  return (await response.json()) as ProcessTemplateDependency;
}

export async function deleteTemplateDependency(
  templateId: string,
  dependencyId: string,
): Promise<void> {
  const response = await fetch(
    `/api/process-templates/${templateId}/dependencies/${dependencyId}`,
    {
      method: "DELETE",
      credentials: "include",
      cache: "no-store",
    },
  );
  if (!response.ok) {
    throw new Error(await parseError(response));
  }
}

export async function publishProcessTemplate(
  templateId: string,
): Promise<{ ok: true }> {
  const response = await fetch(`/api/process-templates/${templateId}/publish`, {
    method: "POST",
    credentials: "include",
    cache: "no-store",
  });
  if (!response.ok) {
    throw new Error(await parseError(response));
  }
  return { ok: true };
}
