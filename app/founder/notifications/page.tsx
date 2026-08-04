"use client";

import { useNotifications } from "@/hooks/use-notifications";
import {
  NotificationHeader,
  NotificationFilters,
  NotificationsList,
} from "@/components/notifications";
import { useTranslations } from "next-intl";

export default function NotificationsPage() {
  const t = useTranslations("founderMisc.notifications");
  const {
    loading,
    error,
    filterRead,
    setFilterRead,
    filteredNotifications,
    unreadCount,
    handleMarkAsRead,
    handleMarkAllAsRead,
  } = useNotifications("founder");

  return (
    <div className="space-y-8">
      <NotificationHeader
        description={t("description")}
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
        loading={loading}
        error={error}
      />
    </div>
  );
}
