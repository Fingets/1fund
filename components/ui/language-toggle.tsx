/**
 * Language Toggle Component
 * Compact UZ / RU / EN segmented control (order per the product doc).
 * Reads and persists the choice through the locale provider.
 */

"use client";

import { useTranslations } from "next-intl";
import { useLocaleSelection } from "@/components/layout/locale-provider";
import { LOCALE_LABELS, type Locale } from "@/messages";

// Display order per the product doc: UZ / RU / EN
const TOGGLE_ORDER: Locale[] = ["uz", "ru", "en"];

export function LanguageToggle({ className = "" }: { className?: string }) {
  const { locale, setLocale } = useLocaleSelection();
  const t = useTranslations("common");

  return (
    <div
      role="group"
      aria-label={t("languageToggle.label")}
      className={`inline-flex items-center rounded-control border border-border bg-background p-0.5 ${className}`}
    >
      {TOGGLE_ORDER.map((option) => (
        <button
          type="button"
          key={option}
          onClick={() => setLocale(option)}
          aria-pressed={locale === option}
          title={t(`languages.${option}`)}
          className={`min-h-9 px-2.5 py-1 text-xs font-medium rounded-control transition-colors ${
            locale === option
              ? "bg-[var(--foreground)] text-[var(--background)]"
              : "text-muted hover:text-foreground"
          }`}
        >
          {LOCALE_LABELS[option]}
        </button>
      ))}
    </div>
  );
}
