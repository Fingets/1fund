/**
 * Supporter Dashboard page header component
 */

"use client";

import { useTranslations } from "next-intl";
import { LoyaltyBadge } from "@/components/ui/loyalty-badge";

interface DashboardHeaderProps {
  title?: string;
  description?: string;
  /** Campaigns backed, for the earned loyalty badge */
  campaignsSupported?: number;
}

export function DashboardHeader({
  title,
  description,
  campaignsSupported,
}: DashboardHeaderProps) {
  const t = useTranslations("supporterDashboard.header");

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-3 flex-wrap mb-2">
        <h1 className="text-3xl md:text-4xl font-bold text-foreground">
          {title ?? t("title")}
        </h1>
        {campaignsSupported !== undefined && (
          <LoyaltyBadge campaignsSupported={campaignsSupported} />
        )}
      </div>
      <p className="text-base md:text-lg text-muted max-w-3xl leading-relaxed">
        {description ?? t("description")}
      </p>
    </div>
  );
}
