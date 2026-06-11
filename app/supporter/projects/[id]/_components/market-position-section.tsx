/**
 * Market Position Component
 * Displays market size, growth, position, and competitors
 */

"use client";

import { motion } from "framer-motion";
import { useTranslations } from "next-intl";
import type { Market } from "../_types/project-growth.types";

interface MarketPositionSectionProps {
  market: Market;
  delay?: number;
}

export function MarketPositionSection({
  market,
  delay = 0.3,
}: MarketPositionSectionProps) {
  const t = useTranslations("supporterProjectDetail.marketPosition");

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay }}
      className="rounded-xl border border-border bg-[var(--surface)] p-5 shadow-sm"
    >
      <h3 className="text-base font-bold text-foreground mb-4">{t("title")}</h3>
      <div className="space-y-4">
        <div>
          <div className="text-sm text-muted mb-1">{t("marketSize")}</div>
          <div className="font-semibold text-foreground">{market.size}</div>
        </div>
        <div>
          <div className="text-sm text-muted mb-1">{t("marketGrowth")}</div>
          <div className="font-semibold text-foreground">{market.growth}</div>
        </div>
        <div>
          <div className="text-sm text-muted mb-1">
            {t("competitivePosition")}
          </div>
          <div className="font-semibold text-foreground">{market.position}</div>
        </div>
        <div className="pt-2 border-t border-border">
          <div className="text-sm text-muted mb-1">
            {t("directCompetitors")}
          </div>
          <div className="font-semibold text-foreground">
            {t("competitorsIdentified", { count: market.competitors })}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
