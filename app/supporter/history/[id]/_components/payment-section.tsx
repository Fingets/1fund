/**
 * Payment Section Component
 * Shows payment details and receipt
 */

"use client";

import { motion } from "framer-motion";
import { Icon } from "@/utils/icon-mapping";
import { formatCurrency } from "@/utils/format";
import { formatDate } from "@/utils/date";
import type { Transaction } from "../../_types/history.types";

interface PaymentSectionProps {
  transaction: Transaction;
}

export function PaymentSection({ transaction }: PaymentSectionProps) {
  const { payment } = transaction;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.1 }}
      className="space-y-4"
    >
      <h2 className="text-2xl font-bold text-[var(--foreground)]">
        Payment Details
      </h2>

      <div className="p-6 rounded-xl border border-[var(--border)] bg-[var(--background)]/50 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <div className="text-sm text-[var(--muted)]">Payment Method</div>
            <div className="text-lg font-semibold text-[var(--foreground)] mt-1">
              {payment.method}
            </div>
          </div>

          <div>
            <div className="text-sm text-[var(--muted)]">Transaction Reference</div>
            <div className="text-lg font-mono text-[var(--foreground)] mt-1">
              {payment.transactionRef || (
                <span className="text-[var(--muted)]">Pending</span>
              )}
            </div>
          </div>

          <div>
            <div className="text-sm text-[var(--muted)]">Amount</div>
            <div className="text-lg font-semibold text-[var(--foreground)] mt-1">
              {formatCurrency(transaction.amount)}
            </div>
          </div>

          <div>
            <div className="text-sm text-[var(--muted)]">Payment Date</div>
            <div className="text-lg font-semibold text-[var(--foreground)] mt-1">
              {payment.paidAt ? (
                formatDate(payment.paidAt)
              ) : (
                <span className="text-[var(--muted)]">Pending</span>
              )}
            </div>
          </div>
        </div>

        {payment.receiptUrl && (
          <div className="pt-4 border-t border-[var(--border)]">
            <a
              href={payment.receiptUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-[var(--accent)] hover:underline"
            >
              <Icon name="file" size={20} />
              <span>View Receipt</span>
            </a>
          </div>
        )}
      </div>
    </motion.div>
  );
}

