/**
 * Global date formatting utilities
 * These are shared across the entire application
 */

/**
 * Formats a date string to a readable format (e.g., "Jan 15, 2024").
 * Deliberately locale-INDEPENDENT: remaining callers are the CSV export and
 * the dormant payment surfaces. UI dates follow the active locale through
 * hooks/use-date-format.ts instead.
 * @param dateString - ISO date string
 * @returns Formatted date string
 */
export function formatDate(dateString: string): string {
  return new Date(dateString).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}
