"use client";

import { useTranslations } from "next-intl";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Filler,
  Legend,
} from "chart.js";
import PageHeader from "@/components/ui/page-header";
import LoadingState from "@/components/ui/loading-state";
import {
  PAYMENTS_ENABLED,
  IDENTITY_VERIFICATION_ENABLED,
} from "@/constants/features";
import { useAdminAnalyticsData } from "./_hooks/use-admin-analytics-data";
import {
  AnalyticsControls,
  FundingOverTimeChart,
  SignupsChart,
  SuccessRateCards,
  CategoryBreakdownChart,
  KycFunnel,
  TopTables,
} from "./_components";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Filler,
  Legend,
);

export default function AdminAnalyticsPage() {
  const t = useTranslations("adminAnalytics");
  const {
    loading,
    series,
    signups,
    success,
    categories,
    funnel,
    topCampaigns,
    topBackers,
    range,
    setRange,
    bucket,
    setBucket,
  } = useAdminAnalyticsData();

  return (
    <div className="space-y-6">
      <PageHeader title={t("title")} subtitle={t("subtitle")} />
      <AnalyticsControls
        range={range}
        onRangeChange={setRange}
        bucket={bucket}
        onBucketChange={setBucket}
      />
      {loading ? (
        <LoadingState />
      ) : (
        <>
          {/* Money analytics (pledged amounts, top backers/campaigns by funds)
              are hidden for the no-payment launch — nothing writes pledges. */}
          <div
            className={`grid grid-cols-1 gap-4 ${PAYMENTS_ENABLED ? "xl:grid-cols-2" : ""}`}
          >
            {PAYMENTS_ENABLED && (
              <FundingOverTimeChart
                data={series}
                bucket={bucket}
                range={range}
              />
            )}
            <SignupsChart data={signups} bucket={bucket} />
          </div>
          <SuccessRateCards success={success} />
          {(PAYMENTS_ENABLED || IDENTITY_VERIFICATION_ENABLED) && (
            <div
              className={`grid grid-cols-1 gap-4 ${PAYMENTS_ENABLED && IDENTITY_VERIFICATION_ENABLED ? "xl:grid-cols-2" : ""}`}
            >
              {PAYMENTS_ENABLED && <CategoryBreakdownChart data={categories} />}
              {IDENTITY_VERIFICATION_ENABLED && <KycFunnel funnel={funnel} />}
            </div>
          )}
          {PAYMENTS_ENABLED && (
            <TopTables campaigns={topCampaigns} backers={topBackers} />
          )}
        </>
      )}
    </div>
  );
}
