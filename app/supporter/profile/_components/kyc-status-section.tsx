/**
 * KYC Status Section Component
 * Displays KYC verification status and checklist
 */

"use client";

import { motion } from "framer-motion";
import { useTranslations } from "next-intl";
import { VerificationChecklistItem } from "./verification-checklist-item";
import type { KYCStatus, KYCStatusType } from "../_types/profile.types";

interface KYCStatusSectionProps {
  kycStatus: KYCStatus;
}

/**
 * Gets the CSS class for KYC status badge
 */
function getKYCStatusColor(status: KYCStatusType): string {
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

/** Maps raw KYC status data values to message keys (display only) */
const KYC_STATUS_KEYS: Record<string, string> = {
  verified: "verified",
  pending: "pending",
  rejected: "rejected",
};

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

export function KYCStatusSection({ kycStatus }: KYCStatusSectionProps) {
  const t = useTranslations("supporterMisc.profile.kyc");
  const statusKey = KYC_STATUS_KEYS[kycStatus.status];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.1 }}
      className="rounded-2xl border border-border bg-[var(--surface)] p-6 shadow-sm"
    >
      <h2 className="text-xl font-bold text-foreground mb-6">{t("title")}</h2>

      <div className="space-y-6">
        {/* Status Badge */}
        <div className="flex items-center gap-4">
          <span
            className={`inline-flex items-center rounded-full px-4 py-2 text-sm font-medium capitalize border ${getKYCStatusColor(
              kycStatus.status,
            )}`}
          >
            {statusKey ? t(`status.${statusKey}`) : kycStatus.status}
          </span>
          {kycStatus.verificationDate && (
            <span className="text-sm text-muted">
              {t("verifiedOn", {
                date: formatVerificationDate(kycStatus.verificationDate),
              })}
            </span>
          )}
        </div>

        {/* Verification Checklist */}
        <div className="space-y-4">
          <VerificationChecklistItem
            label={t("checklist.documentsSubmitted")}
            completed={kycStatus.documentsSubmitted}
            actionLabel={t("checklist.submit")}
            onActionClick={() => {
              // Handle document submission
            }}
            showAction={!kycStatus.documentsSubmitted}
          />

          <VerificationChecklistItem
            label={t("checklist.identityVerified")}
            completed={kycStatus.identityVerified}
          />

          <VerificationChecklistItem
            label={t("checklist.addressVerified")}
            completed={kycStatus.addressVerified}
          />

          <VerificationChecklistItem
            label={t("checklist.identityVerifiedKyc")}
            completed={kycStatus.accreditedSupporter}
          />
        </div>

        {kycStatus.status !== "verified" && (
          <div className="pt-4 border-t border-border">
            <p className="text-sm text-muted mb-4">{t("note")}</p>
            <button
              type="button"
              className="border border-[var(--foreground)] bg-[var(--foreground)] text-[var(--background)] px-6 py-2 text-sm font-normal hover:opacity-90 transition-opacity rounded-lg"
            >
              {t("startVerification")}
            </button>
          </div>
        )}
      </div>
    </motion.div>
  );
}
