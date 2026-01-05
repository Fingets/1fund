"use client";

import { motion } from "framer-motion";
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
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm"
    >
      <div className="flex items-center gap-4">
        <label className="text-sm font-medium text-[var(--foreground)]">
          Filter:
        </label>
        <select
          value={filterRead}
          onChange={(e) => setFilterRead(e.target.value as NotificationFilter)}
          className="rounded-lg border border-[var(--border)] bg-[var(--background)] px-4 py-2 text-sm outline-none focus:border-[var(--foreground)] transition-colors"
        >
          <option value="all">All Notifications</option>
          <option value="unread">Unread Only</option>
          <option value="read">Read Only</option>
        </select>
        <div className="ml-auto text-sm text-[var(--muted)]">
          {filteredNotifications.length} notification
          {filteredNotifications.length !== 1 ? "s" : ""}
          {unreadCount > 0 && (
            <span className="ml-2 text-[var(--accent)]">
              ({unreadCount} unread)
            </span>
          )}
        </div>
      </div>
    </motion.div>
  );
}
