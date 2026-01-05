/**
 * Global time formatting utilities
 * These are shared across the entire application
 */

/**
 * Formats a timestamp as a relative time string (e.g., "2h ago", "3d ago")
 * @param timestamp - ISO timestamp string
 * @returns Formatted relative time string
 */
export function formatTimeAgo(timestamp: string): string {
  const now = new Date();
  const time = new Date(timestamp);
  const diffInSeconds = Math.floor((now.getTime() - time.getTime()) / 1000);

  if (diffInSeconds < 60) return "just now";
  if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
  if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`;
  return `${Math.floor(diffInSeconds / 86400)}d ago`;
}
