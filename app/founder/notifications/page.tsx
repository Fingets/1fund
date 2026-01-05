"use client";

import notificationsData from "@/mock/notifications.json";
import { Notification } from "@/types/notification";
import { useNotifications } from "@/hooks/use-notifications";
import {
  NotificationHeader,
  NotificationFilters,
  NotificationsList,
} from "@/components/notifications";

export default function NotificationsPage() {
  const notifications = notificationsData.notifications as Notification[];
  const {
    filterRead,
    setFilterRead,
    filteredNotifications,
    unreadCount,
    handleMarkAsRead,
    handleMarkAllAsRead,
  } = useNotifications(notifications);

  return (
    <div className="space-y-8">
      <NotificationHeader
        description="Stay updated on your projects, investments, and messages"
        unreadCount={unreadCount}
        onMarkAllAsRead={handleMarkAllAsRead}
      />

      <NotificationFilters
        filterRead={filterRead}
        setFilterRead={setFilterRead}
        filteredNotifications={filteredNotifications}
        unreadCount={unreadCount}
      />

      <NotificationsList
        notifications={filteredNotifications}
        projectBasePath="/founder/projects"
        onMarkAsRead={handleMarkAsRead}
      />
    </div>
  );
}
