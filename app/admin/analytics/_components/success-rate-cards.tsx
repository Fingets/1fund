"use client";

import { useTranslations } from "next-intl";
import StatCard from "@/components/ui/stat-card";
import { formatNumber, formatPercentage } from "@/utils/format";
import type { CampaignSuccess } from "../_types/admin-analytics.types";

/**
 * All-or-nothing outcome stats: settled = campaigns whose deadline has
 * resolved either way; the live count comes from the status breakdown.
 */
export function SuccessRateCards({ success }: { success: CampaignSuccess }) {
  const t = useTranslations("adminAnalytics.cards");

  return (
    <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
      <StatCard
        title={t("successRate")}
        value={formatPercentage(success.successRatePct, 1)}
      />
      <StatCard title={t("settled")} value={formatNumber(success.settled)} />
      <StatCard
        title={t("successful")}
        value={formatNumber(success.successful)}
      />
      <StatCard
        title={t("active")}
        value={formatNumber(success.byStatus.active ?? 0)}
      />
    </div>
  );
}
