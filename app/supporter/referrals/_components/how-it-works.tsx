/**
 * How Referrals Work (6.7)
 * Three-step explainer for the 1% pledge-credit program.
 */

"use client";

import { motion } from "framer-motion";
import { useTranslations } from "next-intl";

const STEP_KEYS = ["share", "pledge", "earn"] as const;

export function HowReferralsWork() {
  const t = useTranslations("supporterMisc.referrals.howItWorks");

  return (
    <div className="rounded-2xl border border-border bg-[var(--surface)] p-6 shadow-sm">
      <h2 className="text-lg font-bold text-foreground mb-5">{t("title")}</h2>
      <ol className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {STEP_KEYS.map((stepKey, index) => (
          <motion.li
            key={stepKey}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="space-y-2"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--foreground)] text-[var(--background)] text-sm font-semibold">
              {index + 1}
            </span>
            <div className="font-semibold text-foreground">
              {t(`steps.${stepKey}.title`)}
            </div>
            <p className="text-sm text-muted leading-relaxed">
              {t(`steps.${stepKey}.description`)}
            </p>
          </motion.li>
        ))}
      </ol>
    </div>
  );
}
