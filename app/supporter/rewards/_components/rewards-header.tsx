/**
 * Rewards Header Component
 * Page title and summary line for My Rewards
 */

"use client";

import { motion } from "framer-motion";

interface RewardsHeaderProps {
  rewardCount: number;
}

export function RewardsHeader({ rewardCount }: RewardsHeaderProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      <h1 className="text-2xl md:text-3xl font-bold text-foreground mb-1">
        My Rewards
      </h1>
      <p className="text-sm text-muted">
        {rewardCount} reward{rewardCount !== 1 ? "s" : ""} from campaigns you
        backed — delivery dates are set by each creator.
      </p>
    </motion.div>
  );
}
