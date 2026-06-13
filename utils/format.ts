/**
 * Global formatting utilities
 * These are shared across the entire application
 */

/**
 * Formats a number as currency (UZS), e.g. "7 200 000 soʻm".
 *
 * Formatted manually rather than via Intl.NumberFormat: the same fixed locale
 * ("uz-UZ", currency UZS) renders differently depending on the runtime's ICU
 * data — the Vercel Node server falls back to "UZS 7,200,000" while the browser
 * emits "7 200 000 soʻm" — which causes a React hydration mismatch for any
 * SSR'd amount. Manual grouping is byte-identical on the server and the client.
 *
 * Non-breaking spaces (U+00A0) keep the number and unit from wrapping.
 *
 * @param amount - The amount to format (UZS, no fractional unit)
 * @returns Formatted currency string (e.g., "7 200 000 soʻm")
 */
export function formatCurrency(amount: number): string {
  const grouped = Math.round(amount)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  return `${grouped} soʻm`;
}

/**
 * Formats a number with thousand separators
 * @param value - The number to format
 * @returns Formatted number string (e.g., "1,000")
 */
export function formatNumber(value: number): string {
  return value.toLocaleString("en-US");
}

/**
 * Formats a number as a percentage
 * @param value - The number to format (0-100)
 * @param decimals - Number of decimal places (default: 0)
 * @returns Formatted percentage string (e.g., "75%")
 */
export function formatPercentage(value: number, decimals: number = 0): string {
  return `${value.toFixed(decimals)}%`;
}

/**
 * Formats an ISO date as a reward delivery month
 * @param isoDate - ISO date string (e.g., "2026-10-01")
 * @returns Month + year (e.g., "October 2026"); the raw string if unparseable
 */
export function formatDelivery(isoDate: string): string {
  const date = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(date.getTime())) return isoDate;
  return date.toLocaleDateString("en-US", { month: "long", year: "numeric" });
}
