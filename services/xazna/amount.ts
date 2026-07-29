/**
 * Centralized Xazna money handling.
 *
 * WHY THIS MODULE EXISTS
 * The bank's integration instruction is internally inconsistent about the
 * amount unit:
 *   - Checkout button section: `amount` — "Сумма платежа (пересылается в сумах)"
 *     i.e. the URL amount is in SUMS.
 *   - `get.info`: "Сумма должна быть рассчитана в тийинах" and the response
 *     table says `amount` (Long) — "Сумма платежа (в тийнах)".
 *   - `pay` example: `"amount": 100000, // 1000.00 so'm` — i.e. TIYIN
 *     (1 UZS = 100 tiyin).
 * Getting this wrong is a 100x error in either direction, so nothing here
 * guesses: the unit used on each leg is an explicit, validated setting
 * (XAZNA_CHECKOUT_AMOUNT_UNIT / XAZNA_CALLBACK_AMOUNT_UNIT) whose defaults
 * follow the document above and which flip to whatever the bank confirms in
 * writing — see docs/XAZNA-INTEGRATION.md.
 *
 * INTERNAL REPRESENTATION
 * Money is always an integer count of the smallest unit (tiyin) — never a
 * float, never a decimal string. All conversion is integer arithmetic.
 */

/** 1 UZS = 100 tiyin. */
export const TIYIN_PER_UZS = 100;

/** Which unit a given leg of the integration speaks. */
export type AmountUnit = "UZS" | "TIYIN";

export const AMOUNT_UNITS: readonly AmountUnit[] = ["UZS", "TIYIN"];

export function isAmountUnit(value: unknown): value is AmountUnit {
  return (
    typeof value === "string" && AMOUNT_UNITS.includes(value as AmountUnit)
  );
}

/**
 * Largest amount we will hand to the gateway. Guards against an overflowing or
 * absurd request long before it reaches the bank; also keeps every product of
 * `minor * 100` inside Number.MAX_SAFE_INTEGER.
 */
export const MAX_AMOUNT_MINOR = 100_000_000_000; // 1,000,000,000.00 UZS

export class AmountError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "AmountError";
  }
}

function assertSafeInteger(
  value: unknown,
  label: string,
): asserts value is number {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    throw new AmountError(`${label} must be a finite number`);
  }
  if (!Number.isInteger(value)) {
    throw new AmountError(`${label} must be an integer (no fractional units)`);
  }
  if (!Number.isSafeInteger(value)) {
    throw new AmountError(`${label} exceeds the safe integer range`);
  }
}

/** Validate a canonical internal amount (tiyin). */
export function assertValidMinor(amountMinor: number): void {
  assertSafeInteger(amountMinor, "amount_minor");
  if (amountMinor <= 0) {
    throw new AmountError("amount_minor must be greater than zero");
  }
  if (amountMinor > MAX_AMOUNT_MINOR) {
    throw new AmountError("amount_minor exceeds the maximum payable amount");
  }
}

/** Whole sums -> tiyin. Rejects fractional sums: the checkout URL is integer-only. */
export function uzsToMinor(amountUzs: number): number {
  assertSafeInteger(amountUzs, "amount_uzs");
  if (amountUzs <= 0) {
    throw new AmountError("amount_uzs must be greater than zero");
  }
  const minor = amountUzs * TIYIN_PER_UZS;
  assertValidMinor(minor);
  return minor;
}

/**
 * Tiyin -> whole sums. Throws on a remainder rather than rounding: silently
 * dropping tiyin would make our books disagree with the bank's.
 */
export function minorToUzs(amountMinor: number): number {
  assertValidMinor(amountMinor);
  if (amountMinor % TIYIN_PER_UZS !== 0) {
    throw new AmountError("amount_minor is not a whole number of sums");
  }
  return amountMinor / TIYIN_PER_UZS;
}

/** Render a canonical amount in the unit a given leg expects. */
export function toWireAmount(amountMinor: number, unit: AmountUnit): number {
  assertValidMinor(amountMinor);
  return unit === "TIYIN" ? amountMinor : minorToUzs(amountMinor);
}

/**
 * Parse an amount received from Xazna (checkout echo or `pay` callback) into
 * the canonical minor unit. Never trusts the value's magnitude — the caller
 * still compares it against the stored invoice amount.
 */
export function fromWireAmount(value: unknown, unit: AmountUnit): number {
  if (typeof value !== "number") {
    throw new AmountError("amount must be a JSON number");
  }
  assertSafeInteger(value, "amount");
  if (value <= 0) {
    throw new AmountError("amount must be greater than zero");
  }
  const minor = unit === "TIYIN" ? value : value * TIYIN_PER_UZS;
  assertValidMinor(minor);
  return minor;
}
