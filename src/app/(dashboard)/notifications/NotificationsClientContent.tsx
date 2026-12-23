"use client";

import Link from "next/link";
import { useCallback, useState } from "react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  fetchNotifications,
  markNotificationRead,
} from "@/lib/api/notifications-api";
import type { AppNotification, SessionUser } from "@/types";

type NotificationsClientContentProps = {
  user: SessionUser;
  initialNotifications: AppNotification[];
};

function taskLink(payload: Record<string, unknown>): string | null {
  const instanceId = payload.process_instance_id;
  if (typeof instanceId === "string" && instanceId.length > 0) {
    return `/processes/instances/${instanceId}`;
  }
  return null;
}

export function NotificationsClientContent({
  user,
  initialNotifications,
}: NotificationsClientContentProps) {
  const [items, setItems] = useState(initialNotifications);
  const [pendingId, setPendingId] = useState<string | null>(null);

  const reload = useCallback(async () => {
    try {
      const data = await fetchNotifications();
      setItems(data);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed to refresh");
    }
  }, []);

  async function handleMarkRead(notification: AppNotification) {
    if (notification.read_at) {
      return;
    }
    setPendingId(notification.id);
    try {
      const updated = await markNotificationRead(notification.id);
      setItems((prev) =>
        prev.map((n) => (n.id === notification.id ? updated : n)),
      );
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed to mark read");
    } finally {
      setPendingId(null);
    }
  }

  if (!user.activeOrganizationId) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Select an organisation</CardTitle>
        </CardHeader>
      </Card>
    );
  }

  const unread = items.filter((n) => !n.read_at).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Notifications</h1>
          <p className="text-muted-foreground text-sm">
            In-app alerts for assignments and tasks ready to start.
          </p>
        </div>
        <Button type="button" variant="outline" size="sm" onClick={() => void reload()}>
          Refresh
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Inbox</CardTitle>
          <CardDescription>
            {unread === 0
              ? "All caught up."
              : `${unread} unread notification${unread === 1 ? "" : "s"}`}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {items.length === 0 ? (
            <p className="text-muted-foreground text-sm">No notifications yet.</p>
          ) : (
            items.map((n) => {
              const href = taskLink(n.payload);
              return (
                <div
                  key={n.id}
                  className={`rounded-lg border p-4 ${
                    n.read_at ? "opacity-75" : "bg-muted/30"
                  }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-medium">{n.title}</span>
                        {!n.read_at ? (
                          <Badge variant="default" className="text-xs">
                            New
                          </Badge>
                        ) : null}
                        <Badge variant="outline" className="text-xs capitalize">
                          {n.type.replaceAll("_", " ")}
                        </Badge>
                      </div>
                      {n.body ? (
                        <p className="text-muted-foreground mt-1 text-sm">{n.body}</p>
                      ) : null}
                      <p className="text-muted-foreground mt-2 text-xs">
                        {new Date(n.created_at).toLocaleString()}
                      </p>
                    </div>
                    <div className="flex shrink-0 gap-2">
                      {href ? (
                        <Link
                          href={href}
                          className="border-border bg-secondary text-secondary-foreground hover:bg-[color-mix(in_oklch,var(--secondary),var(--foreground)_5%)] inline-flex h-7 items-center rounded-[min(var(--radius-md),12px)] px-2.5 text-[0.8rem] font-medium"
                        >
                          View process
                        </Link>
                      ) : null}
                      {!n.read_at ? (
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          disabled={pendingId === n.id}
                          onClick={() => void handleMarkRead(n)}
                        >
                          Mark read
                        </Button>
                      ) : null}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </CardContent>
      </Card>
    </div>
  );
}