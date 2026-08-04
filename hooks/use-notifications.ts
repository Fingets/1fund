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
 * the mark-as-read writes with optimistic updates. Each notification's project
 * link carries the campaign slug; the consuming page prefixes /founder or
 * /supporter (the `role` arg distinguishes which page mounted the hook).
 */
export function useNotifications(role: Role) {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [filterRead, setFilterRead] = useState<NotificationFilter>("all");

  useEffect(() => {
    let active = true;
    setError(false);
    (async () => {
      try {
        const data = await listNotifications();
        if (active) setNotifications(data);
      } catch {
        // A real load failure is distinguished from "no notifications" via
        // the error flag below, rather than left as a silently-empty list.
        if (active) setError(true);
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
    error,
    filterRead,
    setFilterRead,
    filteredNotifications,
    unreadCount,
    handleMarkAsRead,
    handleMarkAllAsRead,
  };
}
