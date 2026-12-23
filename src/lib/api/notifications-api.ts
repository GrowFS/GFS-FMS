import type { AppNotification } from "@/types";

async function parseError(response: Response): Promise<string> {
  const data = (await response.json().catch(() => ({}))) as unknown;
  if (typeof data === "object" && data && "error" in data) {
    return String((data as { error: unknown }).error);
  }
  return `Request failed (${response.status})`;
}

export async function fetchNotifications(): Promise<AppNotification[]> {
  const response = await fetch("/api/notifications", {
    credentials: "include",
    cache: "no-store",
  });
  if (!response.ok) {
    throw new Error(await parseError(response));
  }
  return (await response.json()) as AppNotification[];
}

export async function fetchUnreadNotificationCount(): Promise<number> {
  const response = await fetch("/api/notifications/unread-count", {
    credentials: "include",
    cache: "no-store",
  });
  if (!response.ok) {
    throw new Error(await parseError(response));
  }
  const data = (await response.json()) as { count: number };
  return data.count;
}

export async function markNotificationRead(
  notificationId: string,
): Promise<AppNotification> {
  const response = await fetch(`/api/notifications/${notificationId}`, {
    method: "PATCH",
    credentials: "include",
    cache: "no-store",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ read: true }),
  });
  if (!response.ok) {
    throw new Error(await parseError(response));
  }
  return (await response.json()) as AppNotification;
}