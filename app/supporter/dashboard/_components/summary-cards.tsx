/**
 * Summary Cards Grid Component
 * Displays key metrics in a grid layout
 */

"use client";

import { formatCurrency } from "@/utils/format";
import { SummaryCard } from "./summary-card";
import type { DashboardSummary } from "../_types/dashboard.types";

interface SummaryCardsProps {
  summary: DashboardSummary;
}

export function SummaryCards({ summary }: SummaryCardsProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      <SummaryCard
        icon="billing"
        value={formatCurrency(summary.totalPledged)}
        label="Total Pledged"
        change="12.5%"
        trend="up"
      />

      <SummaryCard
        icon="products"
        value={summary.campaignsSupported.toString()}
        label="Campaigns Supported"
        change="2 new"
        trend="up"
      />

      <SummaryCard
        icon="dashboard"
        value={summary.rewardsPending.toString()}
        label="Rewards Pending"
      />

      <SummaryCard
        icon="eye"
        value={summary.campaignsSaved.toString()}
        label="Campaigns Saved"
      />
    </div>
  );
}
