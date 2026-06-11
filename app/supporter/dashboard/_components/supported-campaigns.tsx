/**
 * Supported Campaigns Component
 * Displays grid of campaigns the supporter is backing
 */

"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { useCurrency } from "@/hooks/use-currency";
import type { SupportedCampaign } from "../_types/dashboard.types";

interface SupportedCampaignsProps {
  campaigns: SupportedCampaign[];
  /** Campaign ids with a recently posted creator update */
  newUpdateProjectIds?: Set<string>;
  delay?: number;
}

export function SupportedCampaigns({
  campaigns,
  newUpdateProjectIds,
  delay = 0.4,
}: SupportedCampaignsProps) {
  const t = useTranslations("supporterDashboard.supportedCampaigns");
  const { format } = useCurrency();

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay }}
      className="lg:col-span-4 rounded-3xl border border-border bg-[var(--surface)] p-5 shadow-sm"
    >
      <div className="mb-4">
        <h3 className="text-lg font-bold text-foreground mb-1">
          {t("title")}
        </h3>
        <p className="text-xs text-muted">{t("subtitle")}</p>
      </div>
      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
        {campaigns.slice(0, 4).map((campaign) => (
          <Link
            key={campaign.id}
            href={`/supporter/projects/${campaign.id}`}
            className="group"
          >
            <motion.div
              whileHover={{ scale: 1.02, y: -2 }}
              className="p-5 rounded-2xl border border-border bg-background/50 hover:bg-background transition-colors"
            >
              <div className="flex items-start justify-between gap-2 mb-2">
                <div className="font-semibold text-foreground group-hover:underline transition-colors">
                  {campaign.projectName}
                </div>
                {newUpdateProjectIds?.has(campaign.id) && (
                  <span className="flex-shrink-0 px-2 py-0.5 text-xs font-medium rounded-full border border-emerald-200 bg-emerald-50 text-emerald-700">
                    {t("newUpdate")}
                  </span>
                )}
              </div>
              <div className="text-xs text-muted mb-3">
                {format(campaign.pledgeAmount)} • {campaign.rewardTier}
              </div>
              <div className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-muted">{t("progress")}</span>
                  <span className="font-semibold text-foreground">
                    {campaign.progress}%
                  </span>
                </div>
                <div className="h-1.5 bg-[var(--border)] rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[var(--foreground)] transition-all"
                    style={{ width: `${campaign.progress}%` }}
                  />
                </div>
              </div>
            </motion.div>
          </Link>
        ))}
      </div>
    </motion.div>
  );
}
