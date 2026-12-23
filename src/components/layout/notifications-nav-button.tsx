"use client";

import Link from "next/link";
import { Bell } from "lucide-react";
import { useEffect, useState } from "react";

import { fetchUnreadNotificationCount } from "@/lib/api/notifications-api";

export function NotificationsNavButton() {
  const [unread, setUnread] = useState<number | null>(null);

  useEffect(() => {
    let cancelled = false;
    void fetchUnreadNotificationCount()
      .then((count) => {
        if (!cancelled) {
          setUnread(count);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setUnread(0);
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <Link
      href="/notifications"
      aria-label="Notifications"
      className="hover:bg-muted relative inline-flex size-8 items-center justify-center rounded-lg"
    >
      <Bell className="size-4" />
      {unread != null && unread > 0 ? (
        <span className="bg-primary text-primary-foreground absolute -top-0.5 -right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[10px] font-medium">
          {unread > 9 ? "9+" : unread}
        </span>
      ) : null}
      <span className="sr-only">
        {unread == null
          ? "Loading notifications"
          : unread === 0
            ? "No unread notifications"
            : `${unread} unread notifications`}
      </span>
    </Link>
  );
}