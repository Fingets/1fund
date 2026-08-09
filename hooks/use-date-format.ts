/**
 * Locale-aware date rendering for client components.
 *
 * Dates previously rendered with hardcoded "en-US" — English month names
 * inside UZ/RU UI. This hook binds Intl formatting to the active UI locale
 * (same SSR-safe source as all other translated text: server HTML renders
 * the UZ default, the stored choice applies on hydration). "uz" resolves to
 * Latin-script Uzbek in Intl, matching the catalog.
 *
 * Data values used in comparisons/filters stay raw — this is display only.
 */

import { useLocaleSelection } from "@/components/layout/locale-provider";
import type { Locale } from "@/messages";

const INTL_TAGS: Record<Locale, string> = {
  uz: "uz",
  ru: "ru",
  en: "en-US",
};

export function useDateFormat(): {
  /** e.g. 9-avg, 2026 / 9 авг. 2026 г. / Aug 9, 2026 */
  formatDate: (iso: string | Date | undefined | null) => string;
  /** e.g. Oktabr 2026 / Октябрь 2026 / October 2026 */
  formatMonthYear: (iso: string | Date | undefined | null) => string;
  /** The BCP-47 tag for ad-hoc Intl calls in the same component */
  intlTag: string;
} {
  const { locale } = useLocaleSelection();
  const intlTag = INTL_TAGS[locale];

  const toDate = (value: string | Date | undefined | null) => {
    if (!value) return null;
    const d = value instanceof Date ? value : new Date(value);
    return Number.isNaN(d.getTime()) ? null : d;
  };

  return {
    formatDate: (value) =>
      toDate(value)?.toLocaleDateString(intlTag, {
        year: "numeric",
        month: "short",
        day: "numeric",
      }) ?? "",
    formatMonthYear: (value) =>
      toDate(value)?.toLocaleDateString(intlTag, {
        month: "long",
        year: "numeric",
      }) ?? "",
    intlTag,
  };
}
