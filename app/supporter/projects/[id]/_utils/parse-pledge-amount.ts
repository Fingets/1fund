/**
 * Pledge amount parsing
 *
 * The pledge input is free text, so supporters naturally type thousand
 * separators ("400,000", "500 000"). parseFloat would silently truncate
 * those to the leading digits — parse strictly instead and reject anything
 * that isn't a plain positive number once separators are stripped.
 */

/** Thousand separators we accept: commas, spaces (incl. NBSP), apostrophes */
const THOUSAND_SEPARATORS = /[,\s' ]/g;

/**
 * Parses a user-typed pledge amount into a canonical number.
 * Returns null when the input isn't a valid positive amount.
 */
export function parsePledgeAmount(input: string): number | null {
  const normalized = input.trim().replace(THOUSAND_SEPARATORS, "");
  if (!/^\d+(\.\d+)?$/.test(normalized)) return null;
  const amount = Number(normalized);
  return Number.isFinite(amount) && amount > 0 ? amount : null;
}
