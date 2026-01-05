/**
 * Verification Status Component
 * Displays KYC/verification status information
 */

"use client";

import { motion } from "framer-motion";

interface VerificationStatusProps {
  delay?: number;
}

export function VerificationStatus({ delay = 0.2 }: VerificationStatusProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay }}
      className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm"
    >
      <h2 className="text-xl font-bold text-[var(--foreground)] mb-6">
        Verification Status
      </h2>
      <div className="flex items-center justify-between p-4 rounded-lg border border-[var(--border)] bg-[var(--background)]/50">
        <div>
          <div className="text-sm font-medium text-[var(--foreground)] mb-1">
            Account Verification
          </div>
          <div className="text-xs text-[var(--muted)]">
            Identity and business verification status
          </div>
        </div>
        <span className="px-3 py-1 text-xs font-medium rounded-full border border-[var(--border)] bg-[var(--background)] text-[var(--muted)]">
          Not Verified
        </span>
      </div>
    </motion.div>
  );
}
