"use client";

import { motion } from "framer-motion";
import { useTranslations } from "next-intl";
import { NotificationFilter } from "@/hooks/use-notifications";
import { Notification } from "@/types/notification";

interface NotificationFiltersProps {
  filterRead: NotificationFilter;
  setFilterRead: (filter: NotificationFilter) => void;
  filteredNotifications: Notification[];
  unreadCount: number;
}

export function NotificationFilters({
  filterRead,
  setFilterRead,
  filteredNotifications,
  unreadCount,
}: NotificationFiltersProps) {
  const t = useTranslations("shared.notifications.filters");

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="rounded-2xl border border-border bg-[var(--surface)] p-6 shadow-sm"
    >
      <div className="flex items-center gap-4">
        <label className="text-sm font-medium text-foreground">
          {t("label")}
        </label>
        <select
          value={filterRead}
          onChange={(e) => setFilterRead(e.target.value as NotificationFilter)}
          className="rounded-lg border border-border bg-background px-4 py-2 text-sm outline-none focus:border-[var(--foreground)] transition-colors"
        >
          <option value="all">{t("all")}</option>
          <option value="unread">{t("unread")}</option>
          <option value="read">{t("read")}</option>
        </select>
        <div className="ml-auto text-sm text-muted">
          {t("count", { count: filteredNotifications.length })}
          {unreadCount > 0 && (
            <span className="ml-2 text-accent">
              {t("unreadCount", { count: unreadCount })}
            </span>
          )}
        </div>
      </div>
    </motion.div>
  );
}
