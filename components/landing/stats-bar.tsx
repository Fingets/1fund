"use client";

import { motion } from "framer-motion";
import { Info } from "lucide-react";
import { useTranslations } from "next-intl";
import {
  LANDING_STAT_DEFS,
  type LandingStats,
} from "@/constants/landing-stats";
import { formatCurrency, formatNumber } from "@/utils/format";

/**
 * Live platform figures fetched server-side in app/page.tsx (see
 * app/_data/landing.ts). Reservation era: the money figure is reserved
 * supporter INTEREST — no funds are collected. Hidden while everything is
 * still zero so the landing never shows an empty brag bar.
 */
export default function StatsBar({ stats }: { stats: LandingStats }) {
  const t = useTranslations("landing.stats");

  const hasAnything = LANDING_STAT_DEFS.some((def) => stats[def.key] > 0);
  if (!hasAnything) return null;

  const formatValue = (def: (typeof LANDING_STAT_DEFS)[number]) =>
    def.format === "currency"
      ? formatCurrency(stats[def.key])
      : formatNumber(stats[def.key]);

  return (
    <section className="bg-background" aria-label={t("ariaLabel")}>
      <div className="max-w-[90rem] mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-50px" }}
          transition={{ duration: 0.6 }}
          className="bg-[var(--foreground)] rounded-3xl px-8 py-10 md:px-12 md:py-12"
        >
          <dl className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-12">
            {LANDING_STAT_DEFS.map((def, index) => (
              <motion.div
                key={def.labelKey}
                initial={{ opacity: 0, y: 15 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="flex flex-col-reverse text-center md:border-r md:border-white/15 last:border-r-0"
              >
                {/* flex-col-reverse keeps the value visually on top while the
                    dt precedes its dd in the DOM, as the dl content model requires */}
                <dt className="text-sm md:text-base text-[var(--background)]/70">
                  {t(def.labelKey)}
                </dt>
                <dd className="text-3xl md:text-2xl lg:text-4xl font-bold text-[var(--background)] mb-2">
                  {formatValue(def)}
                </dd>
              </motion.div>
            ))}
          </dl>
          <p className="mt-6 flex items-center justify-center gap-1.5 text-center text-xs text-[var(--background)]/50">
            <Info size={13} aria-hidden="true" />
            {t("live")}
          </p>
        </motion.div>
      </div>
    </section>
  );
}
