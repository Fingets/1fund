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
        icon="products"
        value={summary.totalProjects.toString()}
        label="Total Projects"
      />

      <SummaryCard
        icon="billing"
        value={formatCurrency(summary.totalFundsRaised)}
        label="Total Funds Raised"
      />

      <SummaryCard
        icon="dashboard"
        value={`${summary.totalEquitySold}%`}
        label="Total Equity Sold"
      />

      <SummaryCard
        icon="users"
        value={summary.activeInvestors.toString()}
        label="Active Investors"
      />
    </div>
  );
}
