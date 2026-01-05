/**
 * Dashboard-specific helper functions for activity handling
 * These are local to the dashboard feature
 */

/**
 * Maps activity type to icon name
 */
export function getActivityIcon(type: string): string {
  switch (type) {
    case "investment":
      return "billing";
    case "message":
      return "message";
    case "milestone":
      return "check";
    default:
      return "activity";
  }
}
