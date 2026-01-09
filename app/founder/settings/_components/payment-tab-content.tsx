/**
 * Payment Tab Content Component
 * Shows payment methods and payment history with bank withdrawals and receipts
 */

"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Icon } from "@/utils/icon-mapping";
import { formatCurrency } from "@/utils/format";
import { formatDate } from "@/utils/date";
import { PaymentMethodsSection } from "./payment-methods-section";

interface PaymentHistoryItem {
  id: string;
  date: string;
  description: string;
  amount: number;
  bankName: string;
  accountLast4: string;
  status: "completed" | "pending" | "failed";
  receipt?: {
    url: string;
    fileName: string;
    uploadedAt: string;
  };
  transactionId?: string;
}

interface PaymentTabContentProps {
  loading?: boolean;
}

const mockPaymentHistory: PaymentHistoryItem[] = [
  {
    id: "1",
    date: "2024-06-15T10:30:00Z",
    description: "Funds withdrawal from bank account",
    amount: 50000,
    bankName: "Chase Bank",
    accountLast4: "7890",
    status: "completed",
    receipt: {
      url: "/receipts/receipt-2024-06-15.pdf",
      fileName: "receipt-2024-06-15.pdf",
      uploadedAt: "2024-06-15T10:35:00Z",
    },
    transactionId: "TXN-2024-0615-001",
  },
  {
    id: "2",
    date: "2024-06-10T14:20:00Z",
    description: "Funds withdrawal from bank account",
    amount: 25000,
    bankName: "Wells Fargo",
    accountLast4: "4567",
    status: "completed",
    receipt: {
      url: "/receipts/receipt-2024-06-10.pdf",
      fileName: "receipt-2024-06-10.pdf",
      uploadedAt: "2024-06-10T14:25:00Z",
    },
    transactionId: "TXN-2024-0610-002",
  },
  {
    id: "3",
    date: "2024-06-01T16:45:00Z",
    description: "Funds withdrawal from bank account",
    amount: 15000,
    bankName: "Chase Bank",
    accountLast4: "7890",
    status: "pending",
    transactionId: "TXN-2024-0601-003",
  },
];

export function PaymentTabContent({
  loading: externalLoading,
}: PaymentTabContentProps) {
  const [paymentHistory] = useState<PaymentHistoryItem[]>(mockPaymentHistory);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "completed":
        return (
          <span className="px-3 py-1 text-xs font-medium rounded-full border border-[var(--accent)] bg-[var(--accent)]/10 text-[var(--accent)]">
            Completed
          </span>
        );
      case "pending":
        return (
          <span className="px-3 py-1 text-xs font-medium rounded-full border border-[var(--border)] bg-[var(--background)] text-[var(--muted)]">
            Pending
          </span>
        );
      case "failed":
        return (
          <span className="px-3 py-1 text-xs font-medium rounded-full border border-red-500/50 bg-red-500/10 text-red-600">
            Failed
          </span>
        );
      default:
        return null;
    }
  };

  const handleViewReceipt = (receiptUrl: string) => {
    window.open(receiptUrl, "_blank");
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      {/* Payment Methods */}
      <PaymentMethodsSection loading={externalLoading} />

      {/* Payment History */}
      <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm">
        <div className="mb-6">
          <h2 className="text-xl font-bold text-[var(--foreground)] mb-1">
            Payment History
          </h2>
          <p className="text-sm text-[var(--muted)]">
            View all withdrawals from your bank account with receipts
          </p>
        </div>

        <div className="space-y-4">
          {paymentHistory.map((item) => (
            <div
              key={item.id}
              className="p-5 rounded-xl border border-[var(--border)] bg-[var(--background)] hover:bg-[var(--surface)] transition-colors"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-start gap-4 flex-1">
                  <div className="h-12 w-12 rounded-lg bg-blue-500/10 flex items-center justify-center flex-shrink-0">
                    <Icon
                      name="arrow-up"
                      size={24}
                      className="text-blue-600"
                    />
                  </div>
                  <div className="flex-1">
                    <div className="font-semibold text-[var(--foreground)] mb-1">
                      {item.description}
                    </div>
                    <div className="text-sm text-[var(--muted)] space-y-1">
                      <div>{formatDate(item.date)}</div>
                      <div className="flex items-center gap-2">
                        <Icon name="bank" size={14} />
                        <span>
                          {item.bankName} •••• {item.accountLast4}
                        </span>
                      </div>
                      {item.transactionId && (
                        <div className="flex items-center gap-2">
                          <Icon name="activity" size={14} />
                          <span className="font-mono text-xs">
                            {item.transactionId}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
                <div className="flex flex-col items-end gap-2 ml-4">
                  <div className="text-right">
                    <div className="font-bold text-lg text-[var(--foreground)]">
                      {formatCurrency(item.amount)}
                    </div>
                  </div>
                  {getStatusBadge(item.status)}
                </div>
              </div>

              {/* Receipt Section */}
              {item.receipt ? (
                <div className="mt-4 pt-4 border-t border-[var(--border)]">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="h-8 w-8 rounded-lg bg-green-500/10 flex items-center justify-center">
                        <Icon name="file" size={16} className="text-green-600" />
                      </div>
                      <div>
                        <div className="text-sm font-medium text-[var(--foreground)]">
                          Receipt Available
                        </div>
                        <div className="text-xs text-[var(--muted)]">
                          {item.receipt.fileName} • Uploaded{" "}
                          {formatDate(item.receipt.uploadedAt)}
                        </div>
                      </div>
                    </div>
                    <button
                      onClick={() => handleViewReceipt(item.receipt!.url)}
                      className="inline-flex items-center gap-2 px-3 py-1.5 text-sm font-medium rounded-lg border border-[var(--border)] bg-[var(--surface)] hover:bg-[var(--background)] transition-colors"
                    >
                      <Icon name="download" size={16} />
                      View Receipt
                    </button>
                  </div>
                </div>
              ) : (
                <div className="mt-4 pt-4 border-t border-[var(--border)]">
                  <div className="flex items-center gap-2 text-sm text-[var(--muted)]">
                    <Icon name="alert-circle" size={16} />
                    <span>Receipt not yet uploaded</span>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>

        {paymentHistory.length === 0 && (
          <div className="text-center py-12">
            <Icon
              name="activity"
              size={48}
              className="text-[var(--muted)] mx-auto mb-4"
            />
            <p className="text-[var(--muted)]">No payment history yet</p>
          </div>
        )}
      </div>
    </motion.div>
  );
}
