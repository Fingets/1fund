"use client";

import { useTranslations } from "next-intl";
import LoadingState from "@/components/ui/loading-state";
import { useAdminSettingsData } from "./_hooks/use-admin-settings-data";
import { useAdminProfileData } from "./_hooks/use-admin-profile-data";
import {
  AccountDetailsCard,
  LanguageCard,
  PlatformFeeCard,
  ProfileOverviewCard,
  ReviewGateCard,
} from "./_components";
import { PAYMENTS_ENABLED } from "@/constants/features";

/**
 * Admin profile: the admin's own account (left column) beside the platform
 * settings they operate (right column). Replaces the former /admin/settings
 * page, which now redirects here.
 */
export default function AdminProfilePage() {
  const t = useTranslations("adminSettings");
  const { profile, loading: profileLoading } = useAdminProfileData();
  const {
    gateEnabled,
    feeRate,
    gateUpdatedAt,
    feeUpdatedAt,
    loading: settingsLoading,
    saveGate,
    saveFee,
  } = useAdminSettingsData();

  if (profileLoading || settingsLoading) {
    return <LoadingState />;
  }

  return (
    <div className="space-y-6">
      <ProfileOverviewCard profile={profile} />

      <div className="grid gap-6 xl:grid-cols-3 xl:items-start">
        <div className="space-y-6 xl:col-span-1">
          <AccountDetailsCard profile={profile} />
          <LanguageCard />
        </div>

        <section
          aria-labelledby="platform-settings-heading"
          className="space-y-4 xl:col-span-2"
        >
          <div>
            <h2
              id="platform-settings-heading"
              className="text-lg font-semibold text-foreground"
            >
              {t("title")}
            </h2>
            <p className="mt-1 text-sm text-muted">{t("subtitle")}</p>
          </div>
          <ReviewGateCard
            enabled={gateEnabled}
            updatedAt={gateUpdatedAt}
            onSave={saveGate}
          />
          {/* platform_fee_rate feeds settlement only, so the editor follows
              the payment surfaces (02-mvp-scope.md §9). */}
          {PAYMENTS_ENABLED && (
            <PlatformFeeCard
              rate={feeRate}
              updatedAt={feeUpdatedAt}
              onSave={saveFee}
            />
          )}
        </section>
      </div>
    </div>
  );
}
