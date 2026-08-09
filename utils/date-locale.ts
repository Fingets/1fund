/**
 * Locale-aware date rendering with a hand-rolled Uzbek path.
 *
 * Browsers are NOT reliable for `uz` Intl data: an embedded Chromium was
 * observed claiming `uz` in supportedLocalesOf() while actually formatting
 * with CLDR root patterns ("2026 M08 8"). Since UZ is the default locale,
 * Uzbek dates are composed manually from CLDR uz-Latn month tables (same
 * precedent as MONTHS_EN in utils/format.ts); RU and EN use Intl, which is
 * universally shipped.
 *
 * Pure module (no React) so it is unit-testable; hooks/use-date-format.ts
 * binds it to the active UI locale for components.
 */

import type { Locale } from "@/messages";

const INTL_TAGS: Record<Exclude<Locale, "uz">, string> = {
  ru: "ru",
  en: "en-US",
};

// CLDR uz-Latn month names (format context, lowercase in running dates).
const UZ_MONTHS_SHORT = [
  "yan",
  "fev",
  "mar",
  "apr",
  "may",
  "iyn",
  "iyl",
  "avg",
  "sen",
  "okt",
  "noy",
  "dek",
];
const UZ_MONTHS_LONG = [
  "yanvar",
  "fevral",
  "mart",
  "aprel",
  "may",
  "iyun",
  "iyul",
  "avgust",
  "sentabr",
  "oktabr",
  "noyabr",
  "dekabr",
];

type DateInput = string | Date | undefined | null;

function toDate(value: DateInput): Date | null {
  if (!value) return null;
  const d = value instanceof Date ? value : new Date(value);
  return Number.isNaN(d.getTime()) ? null : d;
}

const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** "8-avg, 2026" · "8 авг. 2026 г." · "Aug 8, 2026" */
export function formatDateShort(value: DateInput, locale: Locale): string {
  const d = toDate(value);
  if (!d) return "";
  if (locale === "uz")
    return `${d.getDate()}-${UZ_MONTHS_SHORT[d.getMonth()]}, ${d.getFullYear()}`;
  return d.toLocaleDateString(INTL_TAGS[locale], {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

/** "8-avgust, 2026" · "8 августа 2026 г." · "August 8, 2026" */
export function formatDateLong(value: DateInput, locale: Locale): string {
  const d = toDate(value);
  if (!d) return "";
  if (locale === "uz")
    return `${d.getDate()}-${UZ_MONTHS_LONG[d.getMonth()]}, ${d.getFullYear()}`;
  return d.toLocaleDateString(INTL_TAGS[locale], {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

/** "Avgust 2026" · "Август 2026 г." · "August 2026" — reward delivery months */
export function formatMonthYear(value: DateInput, locale: Locale): string {
  const d = toDate(value);
  if (!d) return "";
  if (locale === "uz")
    return `${capitalize(UZ_MONTHS_LONG[d.getMonth()])} ${d.getFullYear()}`;
  const label = d.toLocaleDateString(INTL_TAGS[locale], {
    month: "long",
    year: "numeric",
  });
  return capitalize(label);
}

/** "avg 2026" · "авг. 2026" · "Aug 2026" — compact chart axis points */
export function formatMonthYearShort(value: DateInput, locale: Locale): string {
  const d = toDate(value);
  if (!d) return "";
  if (locale === "uz")
    return `${UZ_MONTHS_SHORT[d.getMonth()]} ${d.getFullYear()}`;
  return d.toLocaleDateString(INTL_TAGS[locale], {
    month: "short",
    year: "numeric",
  });
}

/** "avg" · "авг." · "Aug" — bare chart axis month */
export function formatMonthShort(value: DateInput, locale: Locale): string {
  const d = toDate(value);
  if (!d) return "";
  if (locale === "uz") return UZ_MONTHS_SHORT[d.getMonth()];
  return d.toLocaleDateString(INTL_TAGS[locale], { month: "short" });
}
