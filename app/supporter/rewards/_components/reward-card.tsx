/**
 * Reward Card Component
 * One pledged reward: campaign, tier, amount, expected delivery,
 * fulfillment status, and a Contact Creator action.
 */

"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { formatDelivery } from "@/utils/format";
import { Icon } from "@/utils/icon-mapping";
import { useCurrency } from "@/hooks/use-currency";
import type { PledgedReward, RewardStatus } from "../_types/rewards.types";

const STATUS_STYLES: Record<RewardStatus, string> = {
  Pending: "border-border bg-background text-muted",
  "In Production": "border-amber-200 bg-amber-50 text-amber-700",
  Shipped: "border-sky-200 bg-sky-50 text-sky-700",
  Delivered: "border-emerald-200 bg-emerald-50 text-emerald-700",
};

// Display-only translation keys for canonical data values. The underlying
// values are data (also used as STATUS_STYLES lookup keys) and stay as-is.
const STATUS_KEYS: Record<string, string> = {
  Pending: "pending",
  "In Production": "inProduction",
  Shipped: "shipped",
  Delivered: "delivered",
};

const CATEGORY_KEYS: Record<string, string> = {
  Tech: "tech",
  "Food & Drink": "foodDrink",
  Fashion: "fashion",
  Education: "education",
  "Social Impact": "socialImpact",
  Creative: "creative",
};

interface RewardCardProps {
  reward: PledgedReward;
  index: number;
}

export function RewardCard({ reward, index }: RewardCardProps) {
  const t = useTranslations("supporterRewards.rewardCard");
  const { format } = useCurrency();

  const tg = reward.telegramLink?.trim();
  const telegramHref = tg
    ? tg.startsWith("http")
      ? tg
      : `https://${tg}`
    : null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.05 }}
      className="rounded-2xl border border-border bg-[var(--surface)] p-5 shadow-sm flex flex-col gap-3"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          {reward.projectId ? (
            <Link
              href={`/supporter/projects/${reward.projectId}`}
              className="font-semibold text-foreground hover:underline line-clamp-1"
            >
              {reward.projectName}
            </Link>
          ) : (
            <span className="font-semibold text-foreground line-clamp-1">
              {reward.projectName}
            </span>
          )}
          <div className="text-xs text-muted mt-0.5">
            {CATEGORY_KEYS[reward.category]
              ? t(`categories.${CATEGORY_KEYS[reward.category]}`)
              : reward.category}
          </div>
        </div>
        <span
          className={`flex-shrink-0 px-2.5 py-1 text-xs font-medium rounded-full border ${STATUS_STYLES[reward.rewardStatus]}`}
        >
          {STATUS_KEYS[reward.rewardStatus]
            ? t(`status.${STATUS_KEYS[reward.rewardStatus]}`)
            : reward.rewardStatus}
        </span>
      </div>

      <div className="rounded-xl border border-border bg-background/50 p-3 space-y-1">
        <div className="text-sm font-semibold text-foreground">
          {reward.rewardTier}
        </div>
        <div className="text-xs text-muted">
          {t("pledgedLine", {
            amount: format(reward.pledgeAmount),
            date: new Date(`${reward.pledgeDate}T00:00:00`).toLocaleDateString(
              "en-US",
              { month: "short", day: "numeric", year: "numeric" },
            ),
          })}
        </div>
        <div className="text-xs text-muted">
          {t("expectedDelivery")}{" "}
          <span className="font-medium text-foreground">
            {formatDelivery(reward.estimatedDelivery)}
          </span>
        </div>
      </div>

      <div className="flex items-center justify-between gap-2 mt-auto pt-1">
        <span className="text-xs text-muted">{reward.txnId}</span>
        {telegramHref ? (
          <a
            href={telegramHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-medium border border-border rounded-lg px-3 py-1.5 hover:bg-background transition-colors"
          >
            <Icon name="speech" size={14} />
            {t("joinTelegram")}
          </a>
        ) : (
          <span
            aria-disabled="true"
            title={t("groupComingSoonHint")}
            className="inline-flex items-center gap-1.5 text-xs font-medium border border-border rounded-lg px-3 py-1.5 text-muted opacity-60 cursor-not-allowed"
          >
            <Icon name="speech" size={14} />
            {t("groupComingSoon")}
          </span>
        )}
      </div>
    </motion.div>
  );
}
