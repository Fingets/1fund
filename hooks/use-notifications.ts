"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Notification } from "@/types/notification";
import {
  listNotifications,
  markNotificationRead,
  markAllNotificationsRead,
} from "@/services/notifications-service";

export type NotificationFilter = "all" | "unread" | "read";
type Role = "founder" | "supporter";

/**
 * Loads the current user's notifications from Supabase (RLS-scoped) and wraps
 * the mark-as-read writes with optimistic updates. The route token for each
 * notification's project link is resolved per role in the service layer.
 */
export function useNotifications(role: Role) {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterRead, setFilterRead] = useState<NotificationFilter>("all");

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const data = await listNotifications(role);
        if (active) setNotifications(data);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [role]);

  const filteredNotifications = useMemo(() => {
    if (filterRead === "all") return notifications;
    if (filterRead === "unread") return notifications.filter((n) => !n.read);
    return notifications.filter((n) => n.read);
  }, [notifications, filterRead]);

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications],
  );

  const handleMarkAsRead = useCallback(async (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n)),
    );
    try {
      await markNotificationRead(id);
    } catch {
      // Revert on failure.
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, read: false } : n)),
      );
    }
  }, []);

  const handleMarkAllAsRead = useCallback(async () => {
    const snapshot = notifications;
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    try {
      await markAllNotificationsRead();
    } catch {
      setNotifications(snapshot);
    }
  }, [notifications]);

  return {
    notifications,
    loading,
    filterRead,
    setFilterRead,
    filteredNotifications,
    unreadCount,
    handleMarkAsRead,
    handleMarkAllAsRead,
  };
}
