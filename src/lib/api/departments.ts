import type {
  CreateDepartmentInput,
  UpdateDepartmentInput,
} from "@/lib/validations/departments";
import type { Department } from "@/types";

async function parseError(response: Response): Promise<string> {
  const data = (await response.json().catch(() => ({}))) as unknown;
  if (typeof data === "object" && data && "error" in data) {
    return String((data as { error: unknown }).error);
  }
  return `Request failed (${response.status})`;
}

export async function fetchDepartments(options?: {
  includeInactive?: boolean;
}): Promise<Department[]> {
  const params = options?.includeInactive ? "?includeInactive=true" : "";
  const response = await fetch(`/api/departments${params}`, {
    credentials: "include",
    cache: "no-store",
  });
  if (!response.ok) {
    throw new Error(await parseError(response));
  }
  return (await response.json()) as Department[];
}

export async function createDepartment(
  payload: CreateDepartmentInput,
): Promise<Department> {
  const response = await fetch("/api/departments", {
    method: "POST",
    credentials: "include",
    cache: "no-store",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!response.ok) {
    throw new Error(await parseError(response));
  }
  return (await response.json()) as Department;
}

export async function updateDepartment(
  departmentId: string,
  payload: UpdateDepartmentInput,
): Promise<Department> {
  const response = await fetch(`/api/departments/${departmentId}`, {
    method: "PATCH",
    credentials: "include",
    cache: "no-store",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!response.ok) {
    throw new Error(await parseError(response));
  }
  return (await response.json()) as Department;
}