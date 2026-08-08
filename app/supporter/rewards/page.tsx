/**
 * My Rewards Page
 *
 * Orchestration-only page component listing the rewards a supporter is owed
 * from campaigns they backed.
 *
 * Architecture:
 * - Data fetching: _hooks/use-rewards-data.ts
 * - UI components: _components/
 * - Type definitions: _types/rewards.types.ts
 */

"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { RewardsHeader, RewardCard, RefundCard } from "./_components";
import { SupportContact } from "@/components/ui/support-contact";
import LoadingState from "@/components/ui/loading-state";
import LoadErrorState from "@/components/ui/load-error-state";
import { PAYMENTS_ENABLED } from "@/constants/features";
import { useRewardsData } from "./_hooks/use-rewards-data";

export default function MyRewardsPage() {
  const t = useTranslations("supporterRewards.rewardsPage");
  const { rewards, refunds, loading, error, refresh } = useRewardsData();

  if (loading) {
    return <LoadingState />;
  }

  // A failed load is not "no rewards yet" — offer a retry instead.
  if (error) {
    return <LoadErrorState onRetry={refresh} />;
  }

  return (
    <div className="space-y-6">
      <RewardsHeader rewardCount={rewards.length} />

      {rewards.length === 0 ? (
        <div className="rounded-2xl border border-border bg-[var(--surface)] p-8 text-center">
          <p className="text-sm text-muted mb-4">{t("empty.description")}</p>
          <Link
            href="/supporter/projects"
            className="inline-block border border-[var(--foreground)] bg-[var(--foreground)] text-[var(--background)] px-6 py-3 text-sm font-normal hover:opacity-90 transition-opacity rounded-lg"
          >
            {t("empty.browseCampaigns")}
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {rewards.map((reward, index) => (
            <RewardCard key={reward.id} reward={reward} index={index} />
          ))}
        </div>
      )}

      {/* Refunds from failed campaigns — no money moves under the
          no-payment launch, so the refund pipeline is flag-gated */}
      {PAYMENTS_ENABLED && refunds.length > 0 && (
        <section className="space-y-4 pt-2">
          <div>
            <h2 className="text-xl font-bold text-foreground mb-1">
              {t("refunds.title")}
            </h2>
            <p className="text-sm text-muted">{t("refunds.subtitle")}</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {refunds.map((refund, index) => (
              <RefundCard key={refund.id} refund={refund} index={index} />
            ))}
          </div>
          <SupportContact />
        </section>
      )}
    </div>
  );
}
