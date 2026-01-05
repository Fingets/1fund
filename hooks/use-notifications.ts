import { useState, useMemo } from "react";
import { Notification } from "@/types/notification";

export type NotificationFilter = "all" | "unread" | "read";

export function useNotifications(notifications: Notification[]) {
  const [filterRead, setFilterRead] = useState<NotificationFilter>("all");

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
    const notification = notifications.find((n) => n.id === id);
    if (notification) {
      notification.read = true;
    }
  };

  const handleMarkAllAsRead = () => {
    notifications.forEach((n) => {
      n.read = true;
    });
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
