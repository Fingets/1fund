/**
 * Supporter Dashboard page header component
 */

"use client";

import { useTranslations } from "next-intl";

interface DashboardHeaderProps {
  title?: string;
  description?: string;
}

export function DashboardHeader({ title, description }: DashboardHeaderProps) {
  const t = useTranslations("supporterDashboard.header");

  return (
    <div className="space-y-2">
      <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-2">
        {title ?? t("title")}
      </h1>
      <p className="text-base md:text-lg text-muted max-w-3xl leading-relaxed">
        {description ?? t("description")}
      </p>
    </div>
  );
}
