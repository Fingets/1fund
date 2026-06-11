/**
 * Supporters page header component
 */

"use client";

import { useTranslations } from "next-intl";

interface SupportersHeaderProps {
  title?: string;
  description?: string;
}

export function SupportersHeader({
  title,
  description,
}: SupportersHeaderProps) {
  const t = useTranslations("founderDashboard.supporters.header");

  return (
    <div className="space-y-2">
      <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold text-foreground leading-tight">
        {title ?? t("title")}
      </h1>
      <p className="text-base md:text-lg text-muted max-w-3xl leading-relaxed">
        {description ?? t("description")}
      </p>
    </div>
  );
}
