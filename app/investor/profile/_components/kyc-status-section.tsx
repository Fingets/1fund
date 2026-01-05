/**
 * KYC Status Section Component
 * Displays KYC verification status and checklist
 */

"use client";

import { motion } from "framer-motion";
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
      return "border-[var(--accent)] bg-[var(--accent)]/10 text-[var(--accent)]";
    case "pending":
      return "border-[var(--border)] bg-[var(--background)] text-[var(--muted)]";
    case "rejected":
      return "border-red-500/50 bg-red-500/10 text-red-600 dark:text-red-400";
    default:
      return "border-[var(--border)] bg-[var(--background)] text-[var(--foreground)]";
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

export function KYCStatusSection({ kycStatus }: KYCStatusSectionProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.1 }}
      className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm"
    >
      <h2 className="text-xl font-bold text-[var(--foreground)] mb-6">
        KYC Verification Status
      </h2>

      <div className="space-y-6">
        {/* Status Badge */}
        <div className="flex items-center gap-4">
          <span
            className={`inline-flex items-center rounded-full px-4 py-2 text-sm font-medium capitalize border ${getKYCStatusColor(
              kycStatus.status,
            )}`}
          >
            {kycStatus.status}
          </span>
          {kycStatus.verificationDate && (
            <span className="text-sm text-[var(--muted)]">
              Verified on {formatVerificationDate(kycStatus.verificationDate)}
            </span>
          )}
        </div>

        {/* Verification Checklist */}
        <div className="space-y-4">
          <VerificationChecklistItem
            label="Documents Submitted"
            completed={kycStatus.documentsSubmitted}
            actionLabel="Submit"
            onActionClick={() => {
              // Handle document submission
            }}
            showAction={!kycStatus.documentsSubmitted}
          />

          <VerificationChecklistItem
            label="Identity Verified"
            completed={kycStatus.identityVerified}
          />

          <VerificationChecklistItem
            label="Address Verified"
            completed={kycStatus.addressVerified}
          />

          <VerificationChecklistItem
            label="Accredited Investor Status"
            completed={kycStatus.accreditedInvestor}
          />
        </div>

        {kycStatus.status !== "verified" && (
          <div className="pt-4 border-t border-[var(--border)]">
            <p className="text-sm text-[var(--muted)] mb-4">
              Complete your KYC verification to start investing. This is a mock
              demo - in production, this would require real document submission.
            </p>
            <button
              type="button"
              className="border border-[var(--foreground)] bg-[var(--foreground)] text-[var(--background)] px-6 py-2 text-sm font-normal hover:opacity-90 transition-opacity rounded-lg"
            >
              Start Verification
            </button>
          </div>
        )}
      </div>
    </motion.div>
  );
}
