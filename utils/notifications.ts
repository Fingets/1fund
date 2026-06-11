import { NotificationType } from "@/types/notification";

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
      return "bg-green-500/10 text-green-600";
    case "project_update":
      return "bg-[var(--accent)]/10 text-accent";
    case "new_message":
      return "bg-blue-500/10 text-blue-600";
    default:
      return "bg-[var(--accent)]/10 text-accent";
  }
}
