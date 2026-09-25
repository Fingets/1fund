"use client";

import { motion } from "framer-motion";
import { IDENTITY_VERIFICATION_ENABLED } from "@/constants/features";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { Icon } from "@/utils/icon-mapping";
import { useTimeAgo } from "@/hooks/use-time-ago";
import { Notification } from "@/types/notification";
import {
  getNotificationIcon,
  getNotificationColor,
} from "@/utils/notifications";

interface NotificationItemProps {
  notification: Notification;
  index: number;
  projectBasePath: string; // e.g., "/founder/projects" or "/supporter/projects"
  onMarkAsRead: (id: string) => void;
}

export function NotificationItem({
  notification,
  index,
  projectBasePath,
  onMarkAsRead,
}: NotificationItemProps) {
  const t = useTranslations("shared.notifications.item");
  const timeAgo = useTimeAgo();
  if (!IDENTITY_VERIFICATION_ENABLED && notification.type === "kyc_update")
    return null;

  return (
    <motion.div
      key={notification.id}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.05 }}
      className={`rounded-2xl border border-border bg-[var(--surface)] p-6 shadow-sm hover:shadow-md transition-shadow ${
        !notification.read ? "bg-[var(--accent)]/5" : ""
      }`}
    >
      <div className="flex items-start gap-4">
        {/* Icon */}
        <div
          className={`flex h-12 w-12 items-center justify-center rounded-xl ${getNotificationColor(
            notification.type,
          )}`}
        >
          <Icon name={getNotificationIcon(notification.type)} size={24} />
        </div>

        {/* Content */}
        <div className="flex-1">
          <div className="flex items-start justify-between mb-2">
            <div>
              <h3 className="font-semibold text-foreground mb-1">
                {notification.title}
              </h3>
              <p className="text-sm text-muted">{notification.message}</p>
            </div>
            {!notification.read && (
              <span className="flex h-2 w-2 rounded-full bg-[var(--accent)] ml-4 mt-2" />
            )}
          </div>

          <div className="flex items-center justify-between mt-4">
            <span className="text-xs text-muted">
              {timeAgo(notification.timestamp)}
            </span>
            <div className="flex items-center gap-2">
              {notification.type === "kyc_update" &&
                projectBasePath.startsWith("/founder/") && (
                  <Link
                    href="/founder/settings#verification"
                    className="text-xs text-accent hover:underline"
                  >
                    {t("viewVerification")}
                  </Link>
                )}
              {notification.projectId && (
                <Link
                  href={`${projectBasePath}/${notification.projectId}`}
                  className="text-xs text-accent hover:underline"
                >
                  {t("viewProject")}
                </Link>
              )}
              {!notification.read && (
                <button
                  onClick={() => onMarkAsRead(notification.id)}
                  className="text-xs text-muted hover:text-foreground transition-colors"
                >
                  {t("markAsRead")}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
