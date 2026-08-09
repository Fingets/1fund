/**
 * Global date formatting utilities
 * These are shared across the entire application
 */

/**
 * Formats a date string to a readable format (e.g., "Jan 15, 2024")
 * @param dateString - ISO date string
 * @param intlTag - BCP-47 locale tag; pass useDateFormat().intlTag from
 *   client components so dates follow the UI locale. Defaults to en-US for
 *   locale-independent output (CSV export, dormant payment surfaces).
 * @returns Formatted date string
 */
export function formatDate(dateString: string, intlTag = "en-US"): string {
  return new Date(dateString).toLocaleDateString(intlTag, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}
