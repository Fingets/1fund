/**
 * Reward Tiers Section
 *
 * The core of the reward-based project page: a grid of selectable reward tiers
 * («Выберите вознаграждение»). Shared by the supporter detail page (where
 * «Выбрать» opens the pledge flow) and the public campaign page (where it routes
 * a visitor to register) — behaviour is injected via `onSelect`.
 *
 * Amounts use formatCurrency (canonical UZS), not the supporter currency toggle:
 * the tier amount IS the real pledge amount, so it must stay in so'm.
 */

"use client";

import { motion } from "framer-motion";
import { useTranslations } from "next-intl";
import { useDateFormat } from "@/hooks/use-date-format";
import { formatCurrency, formatDelivery } from "@/utils/format";
import { cn } from "@/utils/class-names";
import type { RewardTier } from "@/app/founder/projects/_types/project.types";

/** Highlight remaining slots as urgent at or below this count. */
const LOW_SLOTS_THRESHOLD = 10;

interface RewardTiersSectionProps {
  tiers: RewardTier[];
  /** Start the pledge flow for the chosen tier */
  onSelect: (tier: RewardTier) => void;
  /** Ended campaigns can't be backed — disable selection */
  campaignEnded?: boolean;
}

export function RewardTiersSection({
  tiers,
  onSelect,
  campaignEnded = false,
}: RewardTiersSectionProps) {
  const t = useTranslations("supporterProjectDetail.rewards");

  if (tiers.length === 0) return null;

  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.3 }}
      className="rounded-xl border border-border bg-[var(--surface)] p-6 shadow-sm"
    >
      <h2 className="mb-4 text-lg font-semibold text-foreground">
        {t("title")}
      </h2>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {tiers.map((tier) => (
          <RewardTierCard
            key={tier.id}
            tier={tier}
            campaignEnded={campaignEnded}
            onSelect={onSelect}
          />
        ))}
      </div>
    </motion.section>
  );
}

function RewardTierCard({
  tier,
  campaignEnded,
  onSelect,
}: {
  tier: RewardTier;
  campaignEnded: boolean;
  onSelect: (tier: RewardTier) => void;
}) {
  const t = useTranslations("supporterProjectDetail.rewards");
  const { intlTag } = useDateFormat();

  const limited = tier.quantityLimit != null;
  const left = tier.slotsLeft ?? 0;
  const soldOut = limited && left === 0;
  const low = limited && left > 0 && left <= LOW_SLOTS_THRESHOLD;
  const disabled = campaignEnded || soldOut;

  return (
    <div
      className={cn(
        "flex flex-col rounded-xl border bg-background p-4",
        tier.isPopular ? "border-accent ring-2 ring-accent" : "border-border",
      )}
    >
      {tier.isPopular && (
        <span className="mb-2 inline-flex w-fit items-center rounded-full bg-[var(--accent)] px-2.5 py-1 text-xs font-medium text-[var(--accent-contrast)]">
          {t("popularBadge")}
        </span>
      )}

      <div className="font-semibold text-foreground">{tier.name}</div>
      <div className="mt-1 text-xl font-bold text-accent">
        {formatCurrency(tier.amountUZS)}
      </div>

      <p className="mt-2 flex-1 text-sm text-muted">{tier.description}</p>

      <div className="mt-3 space-y-1 text-xs">
        <div className="text-muted">
          {t("delivery", {
            date: formatDelivery(tier.estimatedDelivery, intlTag),
          })}
        </div>
        <div
          className={cn(
            soldOut
              ? "font-medium text-red-600"
              : low
                ? "font-medium text-amber-600"
                : "text-muted",
          )}
        >
          {!limited
            ? t("unlimited")
            : soldOut
              ? t("soldOut")
              : t("slotsLeft", { left, limit: tier.quantityLimit ?? 0 })}
        </div>
      </div>

      <button
        type="button"
        onClick={() => onSelect(tier)}
        disabled={disabled}
        className="mt-4 w-full rounded-lg border border-[var(--foreground)] bg-[var(--foreground)] px-4 py-2 text-sm font-normal text-[var(--background)] transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {t("chooseButton")}
      </button>

      <p className="mt-2 text-center text-[11px] leading-snug text-muted">
        {t("chargedOnlyIfGoalMet")}
      </p>
    </div>
  );
}
