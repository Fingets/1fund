/**
 * KYC Status Section Component
 * Displays the supporter's real KYC verification status + checklist (E2.13),
 * and lets them submit (or re-submit) a verification request via useKyc.
 */

"use client";

import { motion } from "framer-motion";
import { useTranslations } from "next-intl";
import { VerificationChecklistItem } from "./verification-checklist-item";
import { useKyc } from "@/hooks/use-kyc";
import type { KycStatusValue } from "@/services/kyc-service";

/**
 * Gets the CSS class for KYC status badge
 */
function getKYCStatusColor(status: KycStatusValue): string {
  switch (status) {
    case "verified":
      return "border-[var(--accent)] bg-[var(--accent)]/10 text-accent";
    case "pending":
      return "border-border bg-background text-muted";
    case "rejected":
      return "border-red-500/50 bg-red-500/10 text-red-600";
    default:
      return "border-border bg-background text-foreground";
  }
}

/**
 * Formats verification date for display (handles null, uses long month format)
 */
function formatVerificationDate(dateString: string | null): string {
  if (!dateString) return "N/A";
  return new Date(dateString).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export function KYCStatusSection() {
  const t = useTranslations("supporterMisc.profile.kyc");
  const tShared = useTranslations("shared.kyc");
  const tLoader = useTranslations("shared.loader");
  const { kyc, loading, submitting, submit } = useKyc();

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.1 }}
      className="rounded-2xl border border-border bg-[var(--surface)] p-6 shadow-sm"
    >
      <h2 className="text-xl font-bold text-foreground mb-6">{t("title")}</h2>

      {loading || !kyc ? (
        <div className="py-8 text-center text-sm text-muted">
          {tLoader("loading")}…
        </div>
      ) : (
        <div className="space-y-6">
          {/* Status Badge */}
          <div className="flex items-center gap-4">
            <span
              className={`inline-flex items-center rounded-full px-4 py-2 text-sm font-medium border ${getKYCStatusColor(
                kyc.status,
              )}`}
            >
              {t(`status.${kyc.status}`)}
            </span>
            {kyc.status === "verified" && kyc.verifiedAt && (
              <span className="text-sm text-muted">
                {t("verifiedOn", {
                  date: formatVerificationDate(kyc.verifiedAt),
                })}
              </span>
            )}
          </div>

          {/* Verification Checklist */}
          <div className="space-y-4">
            <VerificationChecklistItem
              label={t("checklist.documentsSubmitted")}
              completed={kyc.documentsSubmitted}
              actionLabel={
                submitting ? tShared("submitting") : t("checklist.submit")
              }
              onActionClick={submit}
              showAction={!kyc.documentsSubmitted}
            />

            <VerificationChecklistItem
              label={t("checklist.identityVerified")}
              completed={kyc.identityVerified}
            />

            <VerificationChecklistItem
              label={t("checklist.addressVerified")}
              completed={kyc.addressVerified}
            />

            <VerificationChecklistItem
              label={t("checklist.accredited")}
              completed={kyc.accredited}
              accredited
            />
          </div>

          {kyc.status !== "verified" && (
            <div className="pt-4 border-t border-border">
              <p className="text-sm text-muted mb-4">{t("note")}</p>
              <button
                type="button"
                onClick={submit}
                disabled={submitting}
                className="border border-[var(--foreground)] bg-[var(--foreground)] text-[var(--background)] px-6 py-2 text-sm font-normal hover:opacity-90 transition-opacity rounded-lg disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {submitting ? tShared("submitting") : t("startVerification")}
              </button>
            </div>
          )}
        </div>
      )}
    </motion.div>
  );
}
