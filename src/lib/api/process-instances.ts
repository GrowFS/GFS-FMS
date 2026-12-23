import type { LaunchProcessInstanceInput } from "@/lib/validations/process-instances";
import type {
  ProcessInstanceDetail,
  ProcessInstanceListItem,
  PublishedTemplateVersion,
} from "@/types";

async function parseError(response: Response): Promise<string> {
  const data = (await response.json().catch(() => ({}))) as unknown;
  if (typeof data === "object" && data && "error" in data) {
    return String((data as { error: unknown }).error);
  }
  return `Request failed (${response.status})`;
}

export async function fetchProcessInstances(): Promise<ProcessInstanceListItem[]> {
  const response = await fetch("/api/process-instances", {
    credentials: "include",
    cache: "no-store",
  });
  if (!response.ok) {
    throw new Error(await parseError(response));
  }
  return (await response.json()) as ProcessInstanceListItem[];
}

export async function fetchPublishedVersions(
  templateId?: string,
): Promise<PublishedTemplateVersion[]> {
  const params = templateId ? `?templateId=${encodeURIComponent(templateId)}` : "";
  const response = await fetch(
    `/api/process-instances/published-versions${params}`,
    {
      credentials: "include",
      cache: "no-store",
    },
  );
  if (!response.ok) {
    throw new Error(await parseError(response));
  }
  return (await response.json()) as PublishedTemplateVersion[];
}

export async function launchProcessInstance(
  payload: LaunchProcessInstanceInput,
): Promise<ProcessInstanceDetail> {
  const response = await fetch("/api/process-instances", {
    method: "POST",
    credentials: "include",
    cache: "no-store",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!response.ok) {
    throw new Error(await parseError(response));
  }
  return (await response.json()) as ProcessInstanceDetail;
}

export async function fetchProcessInstanceDetail(
  instanceId: string,
): Promise<ProcessInstanceDetail> {
  const response = await fetch(`/api/process-instances/${instanceId}`, {
    credentials: "include",
    cache: "no-store",
  });
  if (!response.ok) {
    throw new Error(await parseError(response));
  }
  return (await response.json()) as ProcessInstanceDetail;
}