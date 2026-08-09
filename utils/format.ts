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
 * Compact UZS amount for tight spaces (chart axis ticks): "15 mln soʻm",
 * "600 ming soʻm". Uses Uzbek magnitude words (ming/mln/mlrd) — the platform
 * currency label, not a translated string.
 * @param amount - The amount to format (UZS)
 */
export function formatCurrencyCompact(amount: number): string {
  const abs = Math.abs(amount);
  const sign = amount < 0 ? "-" : "";
  const scaled = (divisor: number) => {
    const value = abs / divisor;
    return (value >= 10 ? Math.round(value) : Math.round(value * 10) / 10)
      .toString()
      .replace(".", ",");
  };
  if (abs >= 1_000_000_000) return `${sign}${scaled(1_000_000_000)} mlrd soʻm`;
  if (abs >= 1_000_000) return `${sign}${scaled(1_000_000)} mln soʻm`;
  if (abs >= 1_000) return `${sign}${scaled(1_000)} ming soʻm`;
  return `${sign}${abs} soʻm`;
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
 * @param intlTag - BCP-47 locale tag; pass useDateFormat().intlTag from
 *   client components so the month follows the UI locale
 * @returns Month + year (e.g., "October 2026"); the raw string if unparseable
 */
export function formatDelivery(isoDate: string, intlTag = "en-US"): string {
  const date = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(date.getTime())) return isoDate;
  return date.toLocaleDateString(intlTag, { month: "long", year: "numeric" });
}

const MONTHS_EN = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

/**
 * Formats an ISO date-time as "D Month YYYY" (e.g. "5 June 2026").
 *
 * Built manually from UTC parts (no Intl/toLocaleDateString) so the output is
 * byte-identical on the server and the client — avoiding the React hydration
 * mismatch that ICU-backed date formatting causes on SSR'd pages.
 *
 * @param isoDate - ISO date or date-time string
 * @returns Formatted date; the raw string if unparseable
 */
export function formatDate(isoDate: string): string {
  const d = new Date(isoDate);
  if (Number.isNaN(d.getTime())) return isoDate;
  return `${d.getUTCDate()} ${MONTHS_EN[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
}

/**
 * Whole days remaining until a deadline, clamped at 0 (never negative).
 *
 * `now` is passed in (rather than read here) so callers can capture it once on
 * mount — keeping render pure (react-hooks/purity) and SSR/CSR consistent.
 *
 * @param isoDate - deadline ISO string; undefined → 0
 * @param now - reference timestamp in ms (e.g. a mount-captured Date.now())
 */
export function daysLeftUntil(
  isoDate: string | undefined,
  now: number,
): number {
  if (!isoDate) return 0;
  return Math.max(
    0,
    Math.ceil((new Date(isoDate).getTime() - now) / (1000 * 60 * 60 * 24)),
  );
}
