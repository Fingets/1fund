/**
 * Verification Status Component
 * Shows the founder's real KYC status (E2.13). Submitting now requires real
 * document uploads, which live in Settings → Verification — this widget links
 * there instead of firing submit_kyc directly (the RPC refuses without
 * uploaded documents since migration 0021).
 */

"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { useTranslations } from "next-intl";
import { useKyc } from "@/hooks/use-kyc";

interface VerificationStatusProps {
  delay?: number;
}

export function VerificationStatus({ delay = 0.2 }: VerificationStatusProps) {
  const t = useTranslations("founderMisc.profile.verification");
  const tShared = useTranslations("shared.kyc");
  const tLoader = useTranslations("shared.loader");
  const { kyc, loading } = useKyc();

  // Badge: verified > submitted-and-pending > not started.
  const badge = !kyc
    ? {
        label: `${tLoader("loading")}…`,
        cls: "border-border bg-background text-muted",
      }
    : kyc.status === "verified"
      ? {
          label: t("verified"),
          cls: "border-[var(--accent)] bg-[var(--accent)]/10 text-accent",
        }
      : kyc.status === "rejected"
        ? {
            label: t("rejected"),
            cls: "border-red-500/50 bg-red-500/10 text-red-600",
          }
        : kyc.documentsSubmitted
          ? {
              label: t("pending"),
              cls: "border-border bg-background text-foreground",
            }
          : {
              label: t("notVerified"),
              cls: "border-border bg-background text-muted",
            };

  const showSubmit = !loading && kyc && kyc.status !== "verified";

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay }}
      className="rounded-2xl border border-border bg-[var(--surface)] p-6 shadow-sm"
    >
      <h2 className="text-xl font-bold text-foreground mb-6">{t("title")}</h2>
      <div className="flex items-center justify-between p-4 rounded-lg border border-border bg-background/50">
        <div>
          <div className="text-sm font-medium text-foreground mb-1">
            {t("accountVerification")}
          </div>
          <div className="text-xs text-muted">
            {t("accountVerificationHint")}
          </div>
        </div>
        <span
          className={`px-3 py-1 text-xs font-medium rounded-full border ${badge.cls}`}
        >
          {badge.label}
        </span>
      </div>

      {showSubmit && (
        <div className="mt-4 flex justify-end">
          <Link
            href="/founder/settings#verification"
            className="border border-[var(--foreground)] bg-[var(--foreground)] text-[var(--background)] px-6 py-2 text-sm font-normal hover:opacity-90 transition-opacity rounded-lg"
          >
            {tShared("startVerification")}
          </Link>
        </div>
      )}
    </motion.div>
  );
}
