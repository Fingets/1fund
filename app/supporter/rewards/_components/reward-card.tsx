/**
 * Reward Card Component
 * One pledged reward: campaign, tier, amount, expected delivery,
 * fulfillment status, and a Contact Creator action.
 */

"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { formatCurrency } from "@/utils/format";
import type { PledgedReward, RewardStatus } from "../_types/rewards.types";

const STATUS_STYLES: Record<RewardStatus, string> = {
  Pending: "border-border bg-background text-muted",
  "In Production": "border-amber-200 bg-amber-50 text-amber-700",
  Shipped: "border-sky-200 bg-sky-50 text-sky-700",
  Delivered: "border-emerald-200 bg-emerald-50 text-emerald-700",
};

function formatDelivery(isoDate: string): string {
  const date = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(date.getTime())) return isoDate;
  return date.toLocaleDateString("en-US", { month: "long", year: "numeric" });
}

interface RewardCardProps {
  reward: PledgedReward;
  index: number;
}

export function RewardCard({ reward, index }: RewardCardProps) {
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
          <div className="text-xs text-muted mt-0.5">{reward.category}</div>
        </div>
        <span
          className={`flex-shrink-0 px-2.5 py-1 text-xs font-medium rounded-full border ${STATUS_STYLES[reward.rewardStatus]}`}
        >
          {reward.rewardStatus}
        </span>
      </div>

      <div className="rounded-xl border border-border bg-background/50 p-3 space-y-1">
        <div className="text-sm font-semibold text-foreground">
          {reward.rewardTier}
        </div>
        <div className="text-xs text-muted">
          Pledged {formatCurrency(reward.pledgeAmount)} ·{" "}
          {new Date(`${reward.pledgeDate}T00:00:00`).toLocaleDateString(
            "en-US",
            { month: "short", day: "numeric", year: "numeric" },
          )}
        </div>
        <div className="text-xs text-muted">
          Expected delivery:{" "}
          <span className="font-medium text-foreground">
            {formatDelivery(reward.estimatedDelivery)}
          </span>
        </div>
      </div>

      <div className="flex items-center justify-between gap-2 mt-auto pt-1">
        <span className="text-xs text-muted">{reward.txnId}</span>
        <Link
          href={
            reward.projectId
              ? `/supporter/messages?project=${reward.projectId}`
              : "/supporter/messages"
          }
          className="text-xs font-medium border border-border rounded-lg px-3 py-1.5 hover:bg-background transition-colors"
        >
          Contact Creator
        </Link>
      </div>
    </motion.div>
  );
}
