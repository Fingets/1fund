/**
 * Summary Cards Grid Component
 * Displays key metrics in a grid layout
 */

"use client";

import { useTranslations } from "next-intl";
import { useCurrency } from "@/hooks/use-currency";
import { SummaryCard } from "./summary-card";
import type { DashboardSummary } from "../_types/dashboard.types";

interface SummaryCardsProps {
  summary: DashboardSummary;
}

export function SummaryCards({ summary }: SummaryCardsProps) {
  const t = useTranslations("supporterDashboard.summaryCards");
  const { format } = useCurrency();

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      <SummaryCard
        icon="billing"
        value={format(summary.totalPledged)}
        label={t("totalPledged")}
        change="12.5%"
        trend="up"
      />

      <SummaryCard
        icon="products"
        value={summary.campaignsSupported.toString()}
        label={t("campaignsSupported")}
        change={t("campaignsSupportedChange", { count: 2 })}
        trend="up"
      />

      <SummaryCard
        icon="dashboard"
        value={summary.rewardsPending.toString()}
        label={t("rewardsPending")}
      />

      <SummaryCard
        icon="eye"
        value={summary.campaignsSaved.toString()}
        label={t("campaignsSaved")}
      />
    </div>
  );
}
