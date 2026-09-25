"use client";

import { useTranslations } from "next-intl";
import { LanguageToggle } from "@/components/ui/language-toggle";
import { Icon } from "@/utils/icon-mapping";

export function LanguageCard() {
  const t = useTranslations("adminSettings.language");
  return (
    <section className="rounded-2xl border border-border bg-[var(--surface)] p-6 shadow-sm">
      <div className="mb-4 flex items-start gap-3">
        <Icon name="globe" size={20} className="mt-0.5 shrink-0 text-muted" />
        <div>
          <h2 className="text-base font-semibold text-foreground">
            {t("title")}
          </h2>
          <p className="mt-1 text-sm text-muted">{t("description")}</p>
        </div>
      </div>
      <LanguageToggle />
    </section>
  );
}
