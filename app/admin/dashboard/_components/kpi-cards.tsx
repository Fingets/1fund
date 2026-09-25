"use client";

import { useTranslations } from "next-intl";
import StatCard from "@/components/ui/stat-card";
import {
  PAYMENTS_ENABLED,
  IDENTITY_VERIFICATION_ENABLED,
} from "@/constants/features";
import { formatCurrency, formatNumber } from "@/utils/format";
import type { OverviewStats } from "../_types/overview.types";

export function KpiCards({ stats }: { stats: OverviewStats }) {
  const t = useTranslations("adminDashboard.kpis");
  const activeCampaigns = stats.campaigns["active"] ?? 0;

  return (
    <div
      className={`grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3${
        PAYMENTS_ENABLED
          ? IDENTITY_VERIFICATION_ENABLED
            ? " xl:grid-cols-6"
            : " xl:grid-cols-5"
          : ""
      }`}
    >
      {/* Pledge-money KPIs are flag-gated for the no-payment launch */}
      {PAYMENTS_ENABLED && (
        <>
          <StatCard
            title={t("totalRaised")}
            value={formatCurrency(stats.pledges.totalAmount)}
          />
          <StatCard
            title={t("pledges")}
            value={formatNumber(stats.pledges.totalCount)}
          />
        </>
      )}
      <StatCard title={t("users")} value={formatNumber(stats.users.total)} />
      <StatCard
        title={t("activeCampaigns")}
        value={formatNumber(activeCampaigns)}
      />
      {IDENTITY_VERIFICATION_ENABLED && (
        <StatCard
          title={t("kycPending")}
          value={formatNumber(stats.kycPending)}
        />
      )}
      {PAYMENTS_ENABLED && (
        <StatCard
          title={t("raised30d")}
          value={formatCurrency(stats.pledges.amount30d)}
        />
      )}
    </div>
  );
}
