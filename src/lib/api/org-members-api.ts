import type {
  AddOrganizationMemberInput,
  UpdateOrganizationMemberInput,
} from "@/lib/validations/org-member-schemas";
import type { OrganizationMemberListItem } from "@/types";

async function parseError(response: Response): Promise<string> {
  const data = (await response.json().catch(() => ({}))) as unknown;
  if (typeof data === "object" && data && "error" in data) {
    return String((data as { error: unknown }).error);
  }
  return `Request failed (${response.status})`;
}

export async function fetchOrganizationMembers(options?: {
  includeInactive?: boolean;
}): Promise<OrganizationMemberListItem[]> {
  const params = options?.includeInactive ? "?includeInactive=true" : "";
  const response = await fetch(`/api/organization-members${params}`, {
    credentials: "include",
    cache: "no-store",
  });
  if (!response.ok) {
    throw new Error(await parseError(response));
  }
  return (await response.json()) as OrganizationMemberListItem[];
}

export async function addOrganizationMember(
  payload: AddOrganizationMemberInput,
): Promise<OrganizationMemberListItem> {
  const response = await fetch("/api/organization-members", {
    method: "POST",
    credentials: "include",
    cache: "no-store",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!response.ok) {
    throw new Error(await parseError(response));
  }
  return (await response.json()) as OrganizationMemberListItem;
}

export async function updateOrganizationMember(
  memberId: string,
  payload: UpdateOrganizationMemberInput,
): Promise<OrganizationMemberListItem> {
  const response = await fetch(`/api/organization-members/${memberId}`, {
    method: "PATCH",
    credentials: "include",
    cache: "no-store",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!response.ok) {
    throw new Error(await parseError(response));
  }
  return (await response.json()) as OrganizationMemberListItem;
}