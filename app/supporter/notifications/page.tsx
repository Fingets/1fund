"use client";

import { useTranslations } from "next-intl";
import { useNotifications } from "@/hooks/use-notifications";
import {
  NotificationHeader,
  NotificationFilters,
  NotificationsList,
} from "@/components/notifications";

export default function NotificationsPage() {
  const t = useTranslations("supporterMisc.notifications");
  const {
    loading,
    filterRead,
    setFilterRead,
    filteredNotifications,
    unreadCount,
    handleMarkAsRead,
    handleMarkAllAsRead,
  } = useNotifications("supporter");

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
        projectBasePath="/supporter/projects"
        onMarkAsRead={handleMarkAsRead}
        loading={loading}
      />
    </div>
  );
}
