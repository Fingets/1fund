/**
 * Supporter Referrals Page (6.7)
 *
 * Orchestration-only page: the supporter's referral link, the 1%
 * pledge-credit explainer, headline stats, and the list of referred friends.
 *
 * Architecture:
 * - Data: _hooks/use-referral-data.ts (mock; API swap point)
 * - UI: _components/
 * - Types: _types/referral.types.ts
 */

"use client";

import { useTranslations } from "next-intl";
import LoadingState from "@/components/ui/loading-state";
import {
  ReferralLinkCard,
  ReferralStats,
  HowReferralsWork,
  ReferralsList,
} from "./_components";
import { useReferralData } from "./_hooks/use-referral-data";

export default function ReferralsPage() {
  const t = useTranslations("supporterMisc.referrals");
  const { data, loading } = useReferralData();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-2">
          {t("header.title")}
        </h1>
        <p className="text-base md:text-lg text-muted max-w-3xl leading-relaxed">
          {t("header.description")}
        </p>
      </div>

      {loading || !data ? (
        <LoadingState label={t("loading")} className="py-12" />
      ) : (
        <>
          <ReferralStats
            referralsCount={data.referralsCount}
            creditEarnedUZS={data.creditEarnedUZS}
            pendingCreditUZS={data.pendingCreditUZS}
          />

          <ReferralLinkCard referralCode={data.referralCode} />

          <HowReferralsWork />

          <ReferralsList referrals={data.referrals} />
        </>
      )}
    </div>
  );
}
