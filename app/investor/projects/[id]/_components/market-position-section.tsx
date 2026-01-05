/**
 * Market Position Component
 * Displays market size, growth, position, and competitors
 */

"use client";

import { motion } from "framer-motion";
import type { Market } from "../_types/project-growth.types";

interface MarketPositionSectionProps {
  market: Market;
  delay?: number;
}

export function MarketPositionSection({
  market,
  delay = 0.3,
}: MarketPositionSectionProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay }}
      className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm"
    >
      <h3 className="text-base font-bold text-[var(--foreground)] mb-4">
        Market Position
      </h3>
      <div className="space-y-4">
        <div>
          <div className="text-sm text-[var(--muted)] mb-1">Market Size</div>
          <div className="font-semibold text-[var(--foreground)]">
            {market.size}
          </div>
        </div>
        <div>
          <div className="text-sm text-[var(--muted)] mb-1">Market Growth</div>
          <div className="font-semibold text-[var(--foreground)]">
            {market.growth}
          </div>
        </div>
        <div>
          <div className="text-sm text-[var(--muted)] mb-1">
            Competitive Position
          </div>
          <div className="font-semibold text-[var(--foreground)]">
            {market.position}
          </div>
        </div>
        <div className="pt-2 border-t border-[var(--border)]">
          <div className="text-sm text-[var(--muted)] mb-1">
            Direct Competitors
          </div>
          <div className="font-semibold text-[var(--foreground)]">
            {market.competitors} identified
          </div>
        </div>
      </div>
    </motion.div>
  );
}
