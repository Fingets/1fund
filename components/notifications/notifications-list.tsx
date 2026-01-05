"use client";

import { motion } from "framer-motion";
import DataEmpty from "@/components/ui/data-empty";
import { Notification } from "@/types/notification";
import { NotificationItem } from "./notification-item";

interface NotificationsListProps {
  notifications: Notification[];
  projectBasePath: string;
  onMarkAsRead: (id: string) => void;
}

export function NotificationsList({
  notifications,
  projectBasePath,
  onMarkAsRead,
}: NotificationsListProps) {
  if (notifications.length === 0) {
    return (
      <DataEmpty
        title="No notifications"
        description="You're all caught up! No new notifications."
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
