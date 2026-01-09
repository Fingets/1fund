/**
 * Payment History Section Component
 * Shows payment history with transactions and receipts
 */

"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Icon } from "@/utils/icon-mapping";
import { formatCurrency } from "@/utils/format";
import { formatDate } from "@/utils/date";

interface PaymentHistoryItem {
  id: string;
  date: string;
  description: string;
  amount: number;
  type: "investment" | "withdrawal" | "refund";
  paymentMethod: string;
  status: "completed" | "pending" | "failed";
  receipt?: {
    url: string;
    fileName: string;
    uploadedAt: string;
  };
  transactionId?: string;
}

interface PaymentHistorySectionProps {
  loading?: boolean;
}

const mockPaymentHistory: PaymentHistoryItem[] = [
  {
    id: "1",
    date: "2024-06-15T10:30:00Z",
    description: "Investment in TechStart Inc.",
    amount: 50000,
    type: "investment",
    paymentMethod: "Visa •••• 4242",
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
    description: "Investment in GreenEnergy Solutions",
    amount: 25000,
    type: "investment",
    paymentMethod: "Chase Bank •••• 7890",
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
    description: "Funds withdrawal",
    amount: 15000,
    type: "withdrawal",
    paymentMethod: "Chase Bank •••• 7890",
    status: "pending",
    transactionId: "TXN-2024-0601-003",
  },
  {
    id: "4",
    date: "2024-05-25T09:15:00Z",
    description: "Refund from Cancelled Project",
    amount: 10000,
    type: "refund",
    paymentMethod: "Visa •••• 4242",
    status: "completed",
    transactionId: "TXN-2024-0525-004",
  },
];

export function PaymentHistorySection({
  loading: externalLoading,
}: PaymentHistorySectionProps) {
  const [paymentHistory] = useState<PaymentHistoryItem[]>(mockPaymentHistory);
  const [filter, setFilter] = useState<"all" | "investment" | "withdrawal" | "refund">("all");

  const filteredHistory = paymentHistory.filter(
    (item) => filter === "all" || item.type === filter
  );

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

  const getTypeIcon = (type: string) => {
    switch (type) {
      case "investment":
        return "arrow-down";
      case "withdrawal":
        return "arrow-up";
      case "refund":
        return "refresh-ccw";
      default:
        return "activity";
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case "investment":
        return "text-green-600 bg-green-500/10";
      case "withdrawal":
        return "text-blue-600 bg-blue-500/10";
      case "refund":
        return "text-purple-600 bg-purple-500/10";
      default:
        return "text-[var(--muted)] bg-[var(--background)]";
    }
  };

  const handleViewReceipt = (receiptUrl: string) => {
    window.open(receiptUrl, "_blank");
  };

  return (
    <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm">
      <div className="mb-6">
        <h2 className="text-xl font-bold text-[var(--foreground)] mb-1">
          Payment History
        </h2>
        <p className="text-sm text-[var(--muted)] mb-4">
          View all your payment transactions and receipts
        </p>

        {/* Filter */}
        <div className="flex items-center gap-2">
          {(["all", "investment", "withdrawal", "refund"] as const).map((filterType) => (
            <button
              key={filterType}
              onClick={() => setFilter(filterType)}
              className={`px-3 py-1.5 text-sm font-medium rounded-lg transition-colors ${
                filter === filterType
                  ? "border border-[var(--accent)] bg-[var(--accent)]/10 text-[var(--accent)]"
                  : "border border-[var(--border)] bg-[var(--background)] text-[var(--foreground)] hover:bg-[var(--surface)]"
              }`}
            >
              {filterType.charAt(0).toUpperCase() + filterType.slice(1)}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-4">
        {filteredHistory.map((item) => (
          <div
            key={item.id}
            className="p-5 rounded-xl border border-[var(--border)] bg-[var(--background)] hover:bg-[var(--surface)] transition-colors"
          >
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-start gap-4 flex-1">
                <div className={`h-12 w-12 rounded-lg flex items-center justify-center flex-shrink-0 ${getTypeColor(item.type)}`}>
                  <Icon
                    name={getTypeIcon(item.type)}
                    size={24}
                  />
                </div>
                <div className="flex-1">
                  <div className="font-semibold text-[var(--foreground)] mb-1">
                    {item.description}
                  </div>
                  <div className="text-sm text-[var(--muted)] space-y-1">
                    <div>{formatDate(item.date)}</div>
                    <div className="flex items-center gap-2">
                      <Icon name="credit-card" size={14} />
                      <span>{item.paymentMethod}</span>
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
                  <div className={`font-bold text-lg ${
                    item.type === "withdrawal" ? "text-red-600" : "text-green-600"
                  }`}>
                    {item.type === "withdrawal" ? "-" : "+"}
                    {formatCurrency(Math.abs(item.amount))}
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
                  <span>Receipt not available</span>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {filteredHistory.length === 0 && (
        <div className="text-center py-12">
          <Icon
            name="activity"
            size={48}
            className="text-[var(--muted)] mx-auto mb-4"
          />
          <p className="text-[var(--muted)]">
            No payment history found for this filter
          </p>
        </div>
      )}
    </div>
  );
}

