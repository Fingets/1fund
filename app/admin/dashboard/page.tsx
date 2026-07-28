"use client";

import { useTranslations } from "next-intl";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Filler,
  Legend,
} from "chart.js";
import PageHeader from "@/components/ui/page-header";
import LoadingState from "@/components/ui/loading-state";
import { PAYMENTS_ENABLED } from "@/constants/features";
import { useAdminOverviewData } from "./_hooks/use-admin-overview-data";
import {
  KpiCards,
  PledgesTrendChart,
  StatusBreakdown,
  RecentActivity,
} from "./_components";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Filler,
  Legend,
);

export default function AdminDashboardPage() {
  const t = useTranslations("adminDashboard");
  const { stats, loading, error } = useAdminOverviewData();

  if (loading) {
    return <LoadingState />;
  }

  return (
    <div className="space-y-6">
      <PageHeader title={t("title")} subtitle={t("subtitle")} />
      {error ? (
        <p className="text-sm text-red-600">{t("loadError")}</p>
      ) : (
        <>
          <KpiCards stats={stats} />
          {/* Pledge-money trend is flag-gated for the no-payment launch */}
          {PAYMENTS_ENABLED ? (
            <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
              <PledgesTrendChart data={stats.pledgesDaily} />
              <StatusBreakdown stats={stats} />
            </div>
          ) : (
            <StatusBreakdown stats={stats} />
          )}
          <RecentActivity
            pledges={stats.recentPledges}
            campaigns={stats.recentCampaigns}
          />
        </>
      )}
    </div>
  );
}
