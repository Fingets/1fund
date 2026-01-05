"use client";

import { motion } from "framer-motion";

interface NotificationHeaderProps {
  description: string;
  unreadCount: number;
  onMarkAllAsRead: () => void;
}

export function NotificationHeader({
  description,
  unreadCount,
  onMarkAllAsRead,
}: NotificationHeaderProps) {
  return (
    <div className="flex items-center justify-between">
      <div>
        <h1 className="text-3xl md:text-4xl font-bold text-[var(--foreground)] mb-2">
          Notifications
        </h1>
        <p className="text-[var(--muted)]">{description}</p>
      </div>
      {unreadCount > 0 && (
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={onMarkAllAsRead}
          className="border border-[var(--foreground)] bg-transparent text-[var(--foreground)] px-4 py-2 text-sm font-normal hover:opacity-90 transition-opacity rounded-lg"
        >
          Mark all as read
        </motion.button>
      )}
    </div>
  );
}
