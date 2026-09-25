"use client";

import { useTranslations } from "next-intl";
import PageHeader from "@/components/ui/page-header";
import LoadingState from "@/components/ui/loading-state";
import { useAdminSettingsData } from "./_hooks/use-admin-settings-data";
import { LanguageCard, PlatformFeeCard, ReviewGateCard } from "./_components";
import { PAYMENTS_ENABLED } from "@/constants/features";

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
        <LanguageCard />
        <ReviewGateCard
          enabled={gateEnabled}
          updatedAt={gateUpdatedAt}
          onSave={saveGate}
        />
        {/* platform_fee_rate is consumed only by the dormant settlement RPC —
            in the reservation MVP this editor is an interactive control with
            no effect, so it hides with the rest of the payment surfaces
            (02-mvp-scope.md §9) until the payment phase re-enables it. */}
        {PAYMENTS_ENABLED && (
          <PlatformFeeCard
            rate={feeRate}
            updatedAt={feeUpdatedAt}
            onSave={saveFee}
          />
        )}
      </div>
    </div>
  );
}
