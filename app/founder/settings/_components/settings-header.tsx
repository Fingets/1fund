/**
 * Settings page header component
 */

"use client";

import { useTranslations } from "next-intl";

interface SettingsHeaderProps {
  title?: string;
  description?: string;
}

export function SettingsHeader({ title, description }: SettingsHeaderProps) {
  const t = useTranslations("founderSettings.header");

  return (
    <div>
      <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-2">
        {title ?? t("title")}
      </h1>
      <p className="text-muted">{description ?? t("description")}</p>
    </div>
  );
}
