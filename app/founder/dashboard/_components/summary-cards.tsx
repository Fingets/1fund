/**
 * Summary Cards Grid Component
 * Displays key metrics in a grid layout
 */

"use client";

import { useTranslations } from "next-intl";
import { formatCurrency } from "@/utils/format";
import { SummaryCard } from "./summary-card";
import type { DashboardSummary } from "../_types/dashboard.types";

interface SummaryCardsProps {
  summary: DashboardSummary;
}

export function SummaryCards({ summary }: SummaryCardsProps) {
  const t = useTranslations("founderDashboard.dashboard.summaryCards");

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      <SummaryCard
        icon="products"
        value={summary.totalProjects.toString()}
        label={t("totalProjects")}
      />

      <SummaryCard
        icon="billing"
        value={formatCurrency(summary.totalFundsRaised)}
        label={t("totalFundsRaised")}
      />

      <SummaryCard
        icon="dashboard"
        value={summary.activeCampaigns.toString()}
        label={t("activeCampaigns")}
      />

      <SummaryCard
        icon="users"
        value={summary.totalSupporters.toString()}
        label={t("totalSupporters")}
      />
    </div>
  );
}
