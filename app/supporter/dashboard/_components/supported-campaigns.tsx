/**
 * Supported Campaigns Component
 * Displays grid of campaigns the supporter is backing
 */

"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { formatCurrency } from "@/utils/format";
import type { SupportedCampaign } from "../_types/dashboard.types";

interface SupportedCampaignsProps {
  campaigns: SupportedCampaign[];
  delay?: number;
}

export function SupportedCampaigns({
  campaigns,
  delay = 0.4,
}: SupportedCampaignsProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay }}
      className="lg:col-span-4 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm"
    >
      <div className="mb-4">
        <h3 className="text-lg font-bold text-[var(--foreground)] mb-1">
          Campaigns I&apos;m Supporting
        </h3>
        <p className="text-xs text-[var(--muted)]">
          Your latest pledges and their progress
        </p>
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
              className="p-5 rounded-2xl border border-[var(--border)] bg-[var(--background)]/50 hover:bg-[var(--background)] transition-colors"
            >
              <div className="font-semibold text-[var(--foreground)] mb-2 group-hover:underline transition-colors">
                {campaign.projectName}
              </div>
              <div className="text-xs text-[var(--muted)] mb-3">
                {formatCurrency(campaign.pledgeAmount)} •{" "}
                {campaign.rewardTier}
              </div>
              <div className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-[var(--muted)]">Progress</span>
                  <span className="font-semibold text-[var(--foreground)]">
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
