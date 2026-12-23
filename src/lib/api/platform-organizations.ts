import type { CreatePlatformOrganizationInput } from "@/lib/validations/organizations";
import type {
  CreatePlatformOrganizationResult,
  PlatformOrganizationListItem,
} from "@/types";

async function parseError(response: Response): Promise<string> {
  const data = (await response.json().catch(() => ({}))) as unknown;
  if (typeof data === "object" && data && "error" in data) {
    return String((data as { error: unknown }).error);
  }
  return `Request failed (${response.status})`;
}

export async function fetchPlatformOrganizations(): Promise<
  PlatformOrganizationListItem[]
> {
  const response = await fetch("/api/platform/organizations", {
    credentials: "include",
    cache: "no-store",
  });
  if (!response.ok) {
    throw new Error(await parseError(response));
  }
  return (await response.json()) as PlatformOrganizationListItem[];
}

export async function createPlatformOrganization(
  payload: CreatePlatformOrganizationInput,
): Promise<CreatePlatformOrganizationResult> {
  const response = await fetch("/api/platform/organizations", {
    method: "POST",
    credentials: "include",
    cache: "no-store",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!response.ok) {
    throw new Error(await parseError(response));
  }
  return (await response.json()) as CreatePlatformOrganizationResult;
}