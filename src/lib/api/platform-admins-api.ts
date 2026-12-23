import type { GrantPlatformAdminInput } from "@/lib/validations/platform-admins";
import type { PlatformAdminListItem } from "@/types";

async function parseError(response: Response): Promise<string> {
  const data = (await response.json().catch(() => ({}))) as unknown;
  if (typeof data === "object" && data && "error" in data) {
    return String((data as { error: unknown }).error);
  }
  return `Request failed (${response.status})`;
}

export async function fetchPlatformAdmins(): Promise<PlatformAdminListItem[]> {
  const response = await fetch("/api/platform/admins", {
    credentials: "include",
    cache: "no-store",
  });
  if (!response.ok) {
    throw new Error(await parseError(response));
  }
  return (await response.json()) as PlatformAdminListItem[];
}

export async function grantPlatformAdmin(
  payload: GrantPlatformAdminInput,
): Promise<PlatformAdminListItem> {
  const response = await fetch("/api/platform/admins", {
    method: "POST",
    credentials: "include",
    cache: "no-store",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!response.ok) {
    throw new Error(await parseError(response));
  }
  return (await response.json()) as PlatformAdminListItem;
}

export async function revokePlatformAdmin(userId: string): Promise<void> {
  const response = await fetch(`/api/platform/admins/${userId}`, {
    method: "DELETE",
    credentials: "include",
    cache: "no-store",
  });
  if (!response.ok) {
    throw new Error(await parseError(response));
  }
}