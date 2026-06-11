/**
 * Supporters Summary Cards Component
 * Displays key metrics: total supporters, total pledged, reward tiers claimed
 */

"use client";

import { motion } from "framer-motion";
import { useTranslations } from "next-intl";
import { formatCurrency } from "@/utils/format";

interface SupportersSummaryCardsProps {
  totalSupporters: number;
  totalPledged: number;
  tiersClaimed: number;
}

export function SupportersSummaryCards({
  totalSupporters,
  totalPledged,
  tiersClaimed,
}: SupportersSummaryCardsProps) {
  const t = useTranslations("founderDashboard.supporters.summaryCards");

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-3xl border border-border bg-[var(--surface)] p-5 shadow-sm"
      >
        <div className="text-xs font-medium text-muted uppercase tracking-wide mb-2">
          {t("totalSupporters")}
        </div>
        <div className="text-3xl font-bold text-foreground">
          {totalSupporters}
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="rounded-3xl border border-border bg-[var(--surface)] p-5 shadow-sm"
      >
        <div className="text-xs font-medium text-muted uppercase tracking-wide mb-2">
          {t("totalPledged")}
        </div>
        <div className="text-3xl font-bold text-foreground">
          {formatCurrency(totalPledged)}
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="rounded-3xl border border-border bg-[var(--surface)] p-5 shadow-sm"
      >
        <div className="text-xs font-medium text-muted uppercase tracking-wide mb-2">
          {t("tiersClaimed")}
        </div>
        <div className="text-3xl font-bold text-foreground">{tiersClaimed}</div>
      </motion.div>
    </div>
  );
}
