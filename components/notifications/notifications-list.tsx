"use client";

import { motion } from "framer-motion";
import { useTranslations } from "next-intl";
import DataEmpty from "@/components/ui/data-empty";
import { Notification } from "@/types/notification";
import { NotificationItem } from "./notification-item";

interface NotificationsListProps {
  notifications: Notification[];
  projectBasePath: string;
  onMarkAsRead: (id: string) => void;
  loading?: boolean;
  error?: boolean;
}

export function NotificationsList({
  notifications,
  projectBasePath,
  onMarkAsRead,
  loading = false,
  error = false,
}: NotificationsListProps) {
  const t = useTranslations("shared.notifications.list");

  if (loading) {
    return (
      <div className="py-12 text-center text-sm text-muted">{t("loading")}</div>
    );
  }

  if (error) {
    return (
      <div className="py-12 text-center text-sm text-red-600">
        {t("loadError")}
      </div>
    );
  }

  if (notifications.length === 0) {
    return (
      <DataEmpty
        title={t("emptyTitle")}
        description={t("emptyDescription")}
        icon="bell"
      />
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.1 }}
      className="space-y-4"
    >
      {notifications.map((notification, index) => (
        <NotificationItem
          key={notification.id}
          notification={notification}
          index={index}
          projectBasePath={projectBasePath}
          onMarkAsRead={onMarkAsRead}
        />
      ))}
    </motion.div>
  );
}
