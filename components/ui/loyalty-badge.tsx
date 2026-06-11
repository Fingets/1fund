/**
 * Loyalty Badge (6.6)
 * Renders the supporter's earned loyalty tier (Community 3+, Champion 10+)
 * from their campaigns-backed count, or nothing if none is earned yet.
 */

"use client";

import { Award, Trophy } from "lucide-react";
import { useTranslations } from "next-intl";
import { loyaltyTier, type LoyaltyTier } from "@/utils/loyalty";

const TIER_CONFIG: Record<
  LoyaltyTier,
  { Icon: typeof Award; className: string }
> = {
  community: {
    Icon: Award,
    className: "border-emerald-200 bg-emerald-50 text-emerald-700",
  },
  champion: {
    Icon: Trophy,
    className: "border-amber-200 bg-amber-50 text-amber-700",
  },
};

interface LoyaltyBadgeProps {
  campaignsSupported: number;
  className?: string;
}

export function LoyaltyBadge({
  campaignsSupported,
  className = "",
}: LoyaltyBadgeProps) {
  const t = useTranslations("shared.loyalty");
  const tier = loyaltyTier(campaignsSupported);
  if (!tier) return null;

  const { Icon, className: tierClass } = TIER_CONFIG[tier];

  return (
    <span
      title={t(`tiers.${tier}.description`)}
      className={`inline-flex items-center gap-1.5 px-3 py-1 text-xs font-semibold rounded-full border ${tierClass} ${className}`}
    >
      <Icon size={13} strokeWidth={2.5} />
      {t(`tiers.${tier}.label`)}
    </span>
  );
}
