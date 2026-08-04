/**
 * Next Action Banner
 *
 * The dashboard previously gave no contextual guidance — three static
 * quick-action links regardless of campaign state. This surfaces the single
 * highest-priority thing to do: a campaign an admin sent back to draft has
 * no other in-app prompt pointing the founder toward it.
 */

"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { Icon } from "@/utils/icon-mapping";
import type { NeedsAttentionCampaign } from "../_types/dashboard.types";

interface NextActionBannerProps {
  needsAttention: NeedsAttentionCampaign[];
  delay?: number;
}

export function NextActionBanner({
  needsAttention,
  delay = 0.1,
}: NextActionBannerProps) {
  const t = useTranslations("founderDashboard.dashboard.nextAction");

  if (needsAttention.length === 0) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay }}
      className="space-y-3 rounded-2xl border border-amber-300 bg-amber-50 p-4"
    >
      <div className="flex items-start gap-3">
        <Icon
          name="alert-circle"
          size={20}
          className="mt-0.5 shrink-0 text-amber-600"
        />
        <div className="min-w-0 space-y-2">
          <p className="text-sm font-semibold text-amber-900">
            {t("title", { count: needsAttention.length })}
          </p>
          <ul className="space-y-1">
            {needsAttention.map((c) => (
              <li key={c.slug}>
                <Link
                  href={`/founder/projects/${c.slug}`}
                  className="text-sm font-medium text-amber-800 underline hover:text-amber-950"
                >
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </motion.div>
  );
}
