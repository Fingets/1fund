/**
 * Rewards Header Component
 * Page title and summary line for My Rewards
 */

"use client";

import { motion } from "framer-motion";
import { useTranslations } from "next-intl";

interface RewardsHeaderProps {
  rewardCount: number;
}

export function RewardsHeader({ rewardCount }: RewardsHeaderProps) {
  const t = useTranslations("supporterRewards.rewardsPage.header");

  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      <h1 className="text-2xl md:text-3xl font-bold text-foreground mb-1">
        {t("title")}
      </h1>
      <p className="text-sm text-muted">
        {t("subtitle", { count: rewardCount })}
      </p>
    </motion.div>
  );
}
