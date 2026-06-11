/**
 * Rewards Section Component
 * Shows rewards included in the pledge
 */

"use client";

import { motion } from "framer-motion";
import { useTranslations } from "next-intl";
import { Icon } from "@/utils/icon-mapping";
import type { Transaction } from "../../_types/history.types";

interface RewardsSectionProps {
  transaction: Transaction;
}

export function RewardsSection({ transaction }: RewardsSectionProps) {
  const t = useTranslations("supporterRewards.detail.rewards");
  const { rewardTier, rewards } = transaction;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.4 }}
      className="space-y-4"
    >
      <h2 className="text-2xl font-bold text-foreground">{t("title")}</h2>

      <div className="p-6 rounded-xl border border-border bg-background/50 space-y-4">
        {rewardTier && (
          <div>
            <div className="text-sm text-muted">{t("rewardTier")}</div>
            <div className="text-lg font-semibold text-foreground mt-1">
              {rewardTier}
            </div>
          </div>
        )}

        {rewards && rewards.length > 0 && (
          <div>
            <div className="text-sm text-muted mb-3">
              {t("includedRewards")}
            </div>
            <ul className="space-y-2">
              {rewards.map((reward, index) => (
                <li
                  key={index}
                  className="flex items-start gap-2 text-foreground"
                >
                  <Icon
                    name="check"
                    size={20}
                    className="text-green-500 mt-0.5 flex-shrink-0"
                  />
                  <span>{reward}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </motion.div>
  );
}
