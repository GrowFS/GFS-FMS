import type { AcceptInvitationResult } from "@/lib/server/invitations";
import type { CreateInvitationInput } from "@/lib/validations/invitations";
import type { Invitation, InvitationWithLink } from "@/types";

async function parseError(response: Response): Promise<string> {
  const data = (await response.json().catch(() => ({}))) as unknown;
  if (typeof data === "object" && data && "error" in data) {
    return String((data as { error: unknown }).error);
  }
  return `Request failed (${response.status})`;
}

export async function fetchInvitations(): Promise<Invitation[]> {
  const response = await fetch("/api/invitations", {
    credentials: "include",
    cache: "no-store",
  });
  if (!response.ok) {
    throw new Error(await parseError(response));
  }
  return (await response.json()) as Invitation[];
}

export async function createInvitation(
  payload: CreateInvitationInput,
): Promise<InvitationWithLink> {
  const response = await fetch("/api/invitations", {
    method: "POST",
    credentials: "include",
    cache: "no-store",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!response.ok) {
    throw new Error(await parseError(response));
  }
  return (await response.json()) as InvitationWithLink;
}

export async function revokeInvitation(invitationId: string): Promise<void> {
  const response = await fetch(`/api/invitations/${invitationId}`, {
    method: "DELETE",
    credentials: "include",
    cache: "no-store",
  });
  if (!response.ok) {
    throw new Error(await parseError(response));
  }
}

export async function acceptInvitation(
  token: string,
): Promise<AcceptInvitationResult> {
  const response = await fetch("/api/invitations/accept", {
    method: "POST",
    credentials: "include",
    cache: "no-store",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ token }),
  });
  if (!response.ok) {
    throw new Error(await parseError(response));
  }
  return (await response.json()) as AcceptInvitationResult;
}