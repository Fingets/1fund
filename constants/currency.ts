/**
 * Display currency options (6.1)
 *
 * UZS is the platform's canonical currency — all amounts in mock data and the
 * pledge flow are UZS. USD is a *display-only* convenience for international
 * supporters: amounts are converted at a fixed mock rate and shown as an
 * approximation. No money ever changes currency; this only affects rendering.
 *
 * The real rate would come from an FX API; keep the swap point here.
 */

export const DISPLAY_CURRENCIES = ["UZS", "USD"] as const;
export type DisplayCurrency = (typeof DISPLAY_CURRENCIES)[number];

export const DEFAULT_CURRENCY: DisplayCurrency = "UZS";

/** Short labels for the toggle */
export const CURRENCY_LABELS: Record<DisplayCurrency, string> = {
  UZS: "UZS",
  USD: "USD",
};

/** Mock fixed exchange rate: how many UZS per 1 USD (approx. mid-2026). */
export const UZS_PER_USD = 12600;

export function isDisplayCurrency(value: unknown): value is DisplayCurrency {
  return (
    typeof value === "string" &&
    (DISPLAY_CURRENCIES as readonly string[]).includes(value)
  );
}
