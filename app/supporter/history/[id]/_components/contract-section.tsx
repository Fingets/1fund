/**
 * Contract Section Component
 * Shows contract details and status
 */

"use client";

import { motion } from "framer-motion";
import { Icon } from "@/utils/icon-mapping";
import { formatDate } from "@/utils/date";
import type { Transaction } from "../../_types/history.types";

interface ContractSectionProps {
  transaction: Transaction;
}

function getContractStatusColor(status: string): string {
  switch (status) {
    case "signed":
      return "bg-green-500/10 text-green-500 border-green-500/20";
    case "pending":
      return "bg-yellow-500/10 text-yellow-500 border-yellow-500/20";
    case "draft":
      return "bg-gray-500/10 text-gray-500 border-gray-500/20";
    default:
      return "bg-gray-500/10 text-gray-500 border-gray-500/20";
  }
}

function getContractStatusLabel(status: string): string {
  switch (status) {
    case "signed":
      return "Signed";
    case "pending":
      return "Pending Signature";
    case "draft":
      return "Draft";
    default:
      return status;
  }
}

export function ContractSection({ transaction }: ContractSectionProps) {
  const { contract } = transaction;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.3 }}
      className="space-y-4"
    >
      <h2 className="text-2xl font-bold text-[var(--foreground)]">Contract</h2>

      <div className="p-6 rounded-xl border border-[var(--border)] bg-[var(--background)]/50 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <div className="text-sm text-[var(--muted)]">Contract ID</div>
            <div className="text-lg font-mono text-[var(--foreground)] mt-1">
              {contract.contractId}
            </div>
          </div>

          <div>
            <div className="text-sm text-[var(--muted)]">Status</div>
            <div className="mt-1">
              <span
                className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-medium border ${getContractStatusColor(
                  contract.status,
                )}`}
              >
                {getContractStatusLabel(contract.status)}
              </span>
            </div>
          </div>

          <div>
            <div className="text-sm text-[var(--muted)]">Signed Date</div>
            <div className="text-lg font-semibold text-[var(--foreground)] mt-1">
              {contract.signedAt ? (
                formatDate(contract.signedAt)
              ) : (
                <span className="text-[var(--muted)]">Not signed yet</span>
              )}
            </div>
          </div>
        </div>

        {contract.url && (
          <div className="pt-4 border-t border-[var(--border)]">
            <a
              href={contract.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-[var(--accent)] hover:underline"
            >
              <Icon name="file" size={20} />
              <span>View Contract</span>
            </a>
          </div>
        )}
      </div>
    </motion.div>
  );
}

