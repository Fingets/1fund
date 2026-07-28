"use client";

import { useTranslations } from "next-intl";
import PageHeader from "@/components/ui/page-header";
import LoadingState from "@/components/ui/loading-state";
import { useAdminSettingsData } from "./_hooks/use-admin-settings-data";
import { PlatformFeeCard, ReviewGateCard } from "./_components";

export default function AdminSettingsPage() {
  const t = useTranslations("adminSettings");
  const {
    gateEnabled,
    feeRate,
    gateUpdatedAt,
    feeUpdatedAt,
    loading,
    saveGate,
    saveFee,
  } = useAdminSettingsData();

  if (loading) {
    return <LoadingState />;
  }

  return (
    <div className="space-y-6">
      <PageHeader title={t("title")} subtitle={t("subtitle")} />
      <div className="max-w-3xl space-y-6">
        <ReviewGateCard
          enabled={gateEnabled}
          updatedAt={gateUpdatedAt}
          onSave={saveGate}
        />
        <PlatformFeeCard
          rate={feeRate}
          updatedAt={feeUpdatedAt}
          onSave={saveFee}
        />
      </div>
    </div>
  );
}
