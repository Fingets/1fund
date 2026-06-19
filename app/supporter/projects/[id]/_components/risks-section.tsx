/**
 * Risks Section («Риски и сложности»)
 * An honest note from the creator on what could delay delivery. Counter-
 * intuitively builds trust (Kickstarter requires it). Hidden when empty.
 */

"use client";

import { motion } from "framer-motion";
import { useTranslations } from "next-intl";

interface RisksSectionProps {
  risks: string | null;
  delay?: number;
}

export function RisksSection({ risks, delay = 0.75 }: RisksSectionProps) {
  const t = useTranslations("supporterProjectDetail.risks");

  if (!risks || !risks.trim()) return null;

  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay }}
      className="rounded-xl border border-border bg-[var(--surface)] p-6 shadow-sm"
    >
      <h2 className="mb-3 text-lg font-semibold text-foreground">
        {t("title")}
      </h2>
      <p className="whitespace-pre-line text-sm leading-relaxed text-foreground">
        {risks}
      </p>
    </motion.section>
  );
}
