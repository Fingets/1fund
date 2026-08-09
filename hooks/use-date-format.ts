/**
 * Locale-aware date rendering for client components.
 *
 * Binds utils/date-locale.ts (hand-rolled Uzbek, Intl for RU/EN — browser
 * ICU is unreliable for `uz`, see that module) to the active UI locale, via
 * the same SSR-safe source as all other translated text: server HTML renders
 * the UZ default, the stored choice applies on hydration.
 *
 * Data values used in comparisons/filters stay raw — this is display only.
 */

import { useMemo } from "react";
import { useLocaleSelection } from "@/components/layout/locale-provider";
import {
  formatDateShort,
  formatDateLong,
  formatMonthYear,
  formatMonthYearShort,
  formatMonthShort,
} from "@/utils/date-locale";

type DateInput = string | Date | undefined | null;

export function useDateFormat(): {
  /** "8-avg, 2026" · "8 авг. 2026 г." · "Aug 8, 2026" */
  formatDate: (value: DateInput) => string;
  /** "8-avgust, 2026" · "8 августа 2026 г." · "August 8, 2026" */
  formatLongDate: (value: DateInput) => string;
  /** "Avgust 2026" · "Август 2026 г." · "August 2026" */
  formatMonthYear: (value: DateInput) => string;
  /** "avg 2026" · "авг. 2026" · "Aug 2026" */
  formatMonthYearShort: (value: DateInput) => string;
  /** "avg" · "авг." · "Aug" */
  formatMonthShort: (value: DateInput) => string;
} {
  const { locale } = useLocaleSelection();

  // Memoized per locale so the functions are stable identities — safe to use
  // in useMemo/useEffect dependency arrays without spurious recomputes.
  return useMemo(
    () => ({
      formatDate: (value: DateInput) => formatDateShort(value, locale),
      formatLongDate: (value: DateInput) => formatDateLong(value, locale),
      formatMonthYear: (value: DateInput) => formatMonthYear(value, locale),
      formatMonthYearShort: (value: DateInput) =>
        formatMonthYearShort(value, locale),
      formatMonthShort: (value: DateInput) => formatMonthShort(value, locale),
    }),
    [locale],
  );
}
