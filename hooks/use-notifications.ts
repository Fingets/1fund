import { useState, useMemo, useEffect } from "react";
import { Notification } from "@/types/notification";

export type NotificationFilter = "all" | "unread" | "read";

export function useNotifications(initialNotifications: Notification[]) {
  const [notifications, setNotifications] =
    useState<Notification[]>(initialNotifications);
  const [filterRead, setFilterRead] = useState<NotificationFilter>("all");

  // Keep local state in sync if the source list reference changes
  useEffect(() => {
    setNotifications(initialNotifications);
  }, [initialNotifications]);

  const filteredNotifications = useMemo(() => {
    if (filterRead === "all") return notifications;
    if (filterRead === "unread") return notifications.filter((n) => !n.read);
    return notifications.filter((n) => n.read);
  }, [notifications, filterRead]);

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications],
  );

  const handleMarkAsRead = (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n)),
    );
  };

  const handleMarkAllAsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  return {
    filterRead,
    setFilterRead,
    filteredNotifications,
    unreadCount,
    handleMarkAsRead,
    handleMarkAllAsRead,
  };
}
