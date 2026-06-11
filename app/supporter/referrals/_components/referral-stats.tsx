/**
 * Referral Stats (6.7)
 * Headline numbers: friends referred, credit earned, credit pending.
 * Money respects the supporter's display-currency choice.
 */

"use client";

import { motion } from "framer-motion";
import { useTranslations } from "next-intl";
import { useCurrency } from "@/hooks/use-currency";

interface ReferralStatsProps {
  referralsCount: number;
  creditEarnedUZS: number;
  pendingCreditUZS: number;
}

export function ReferralStats({
  referralsCount,
  creditEarnedUZS,
  pendingCreditUZS,
}: ReferralStatsProps) {
  const t = useTranslations("supporterMisc.referrals.stats");
  const { format } = useCurrency();

  const cards = [
    { label: t("friendsReferred"), value: referralsCount.toString() },
    { label: t("creditEarned"), value: format(creditEarnedUZS) },
    { label: t("creditPending"), value: format(pendingCreditUZS) },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {cards.map((card, index) => (
        <motion.div
          key={card.label}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.1 }}
          className="rounded-3xl border border-border bg-[var(--surface)] p-5 shadow-sm"
        >
          <div className="text-xs font-medium text-muted uppercase tracking-wide mb-2">
            {card.label}
          </div>
          <div className="text-3xl font-bold text-foreground">{card.value}</div>
        </motion.div>
      ))}
    </div>
  );
}
