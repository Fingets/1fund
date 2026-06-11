/**
 * Referrals List (6.7)
 * The supporter's referred friends: who joined, what they pledged, and the
 * 1% credit earned, with a Credited/Pending status. Amounts respect the
 * display-currency choice.
 */

"use client";

import { motion } from "framer-motion";
import { useTranslations } from "next-intl";
import { useCurrency } from "@/hooks/use-currency";
import { formatDate } from "@/utils/date";
import type { Referral } from "../_types/referral.types";

// Display-only keys for the canonical status values (the value stays as-is).
const STATUS_KEYS: Record<string, string> = {
  Credited: "credited",
  Pending: "pending",
};

const STATUS_STYLES: Record<string, string> = {
  Credited: "border-emerald-200 bg-emerald-50 text-emerald-700",
  Pending: "border-amber-200 bg-amber-50 text-amber-700",
};

interface ReferralsListProps {
  referrals: Referral[];
}

export function ReferralsList({ referrals }: ReferralsListProps) {
  const t = useTranslations("supporterMisc.referrals.list");
  const { format } = useCurrency();

  return (
    <div className="rounded-2xl border border-border bg-[var(--surface)] p-6 shadow-sm">
      <h2 className="text-lg font-bold text-foreground mb-4">{t("title")}</h2>

      {referrals.length === 0 ? (
        <p className="text-sm text-muted py-6 text-center">{t("empty")}</p>
      ) : (
        <ul className="divide-y divide-border">
          {referrals.map((referral, index) => (
            <motion.li
              key={referral.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className="flex items-center justify-between gap-4 py-3"
            >
              <div className="min-w-0">
                <div className="font-medium text-foreground">
                  {referral.name}
                </div>
                <div className="text-xs text-muted">
                  {t("joinedPledged", {
                    date: formatDate(referral.joinedDate),
                    amount: format(referral.pledgedUZS),
                  })}
                </div>
              </div>
              <div className="flex items-center gap-3 flex-shrink-0">
                <span className="text-sm font-semibold text-foreground">
                  {t("creditAmount", { amount: format(referral.creditUZS) })}
                </span>
                <span
                  className={`px-2.5 py-1 text-xs font-medium rounded-full border ${STATUS_STYLES[referral.status]}`}
                >
                  {STATUS_KEYS[referral.status]
                    ? t(`status.${STATUS_KEYS[referral.status]}`)
                    : referral.status}
                </span>
              </div>
            </motion.li>
          ))}
        </ul>
      )}
    </div>
  );
}
