import { NotificationType } from "@/types/notification";

/**
 * Formats a timestamp string into a human-readable relative time
 */
export function formatNotificationTime(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const diffInHours = (now.getTime() - date.getTime()) / (1000 * 60 * 60);

  if (diffInHours < 1) {
    return "Just now";
  } else if (diffInHours < 24) {
    return `${Math.floor(diffInHours)} hour${Math.floor(diffInHours) !== 1 ? "s" : ""} ago`;
  } else {
    const diffInDays = Math.floor(diffInHours / 24);
    return `${diffInDays} day${diffInDays !== 1 ? "s" : ""} ago`;
  }
}

/**
 * Returns the icon name for a notification type
 */
export function getNotificationIcon(type: NotificationType | string): string {
  switch (type) {
    case "investment_confirmed":
      return "check";
    case "project_update":
      return "products";
    case "new_message":
      return "message";
    default:
      return "bell";
  }
}

/**
 * Returns the color classes for a notification type
 */
export function getNotificationColor(type: NotificationType | string): string {
  switch (type) {
    case "investment_confirmed":
      return "bg-green-500/10 text-green-600 dark:text-green-400";
    case "project_update":
      return "bg-[var(--accent)]/10 text-[var(--accent)]";
    case "new_message":
      return "bg-blue-500/10 text-blue-600 dark:text-blue-400";
    default:
      return "bg-[var(--accent)]/10 text-[var(--accent)]";
  }
}
