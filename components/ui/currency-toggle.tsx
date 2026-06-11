/**
 * Currency Toggle Component (6.1)
 * Compact UZS / USD segmented control for supporters. Reads and persists the
 * display-currency choice through the useCurrency hook.
 */

"use client";

import { useTranslations } from "next-intl";
import { useCurrency } from "@/hooks/use-currency";
import { DISPLAY_CURRENCIES, CURRENCY_LABELS } from "@/constants/currency";

export function CurrencyToggle({ className = "" }: { className?: string }) {
  const { currency, setCurrency } = useCurrency();
  const t = useTranslations("common.currencyToggle");

  return (
    <div
      role="group"
      aria-label={t("label")}
      className={`inline-flex items-center rounded-full border border-border bg-background p-0.5 ${className}`}
    >
      {DISPLAY_CURRENCIES.map((option) => (
        <button
          key={option}
          onClick={() => setCurrency(option)}
          aria-pressed={currency === option}
          title={t(`options.${option}`)}
          className={`px-2.5 py-1 text-xs font-medium rounded-full transition-colors ${
            currency === option
              ? "bg-[var(--foreground)] text-[var(--background)]"
              : "text-muted hover:text-foreground"
          }`}
        >
          {CURRENCY_LABELS[option]}
        </button>
      ))}
    </div>
  );
}
