/**
 * Payment History Section Component
 * Shows payment history with transactions and receipts
 */

"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { useTranslations } from "next-intl";
import { Icon } from "@/utils/icon-mapping";
import { formatDate } from "@/utils/date";
import { useCurrency } from "@/hooks/use-currency";

interface PaymentHistoryItem {
  id: string;
  date: string;
  description: string;
  amount: number;
  type: "pledge" | "withdrawal" | "refund";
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
    description: "Pledge in TechStart Inc.",
    amount: 50000,
    type: "pledge",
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
    description: "Pledge in GreenEnergy Solutions",
    amount: 25000,
    type: "pledge",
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
  const t = useTranslations("supporterMisc.settings.payment.history");
  const { format } = useCurrency();
  const [paymentHistory] = useState<PaymentHistoryItem[]>(mockPaymentHistory);
  const [filter, setFilter] = useState<
    "all" | "pledge" | "withdrawal" | "refund"
  >("all");

  const filteredHistory = paymentHistory.filter(
    (item) => filter === "all" || item.type === filter,
  );

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "completed":
        return (
          <span className="px-3 py-1 text-xs font-medium rounded-full border border-[var(--accent)] bg-[var(--accent)]/10 text-accent">
            {t("status.completed")}
          </span>
        );
      case "pending":
        return (
          <span className="px-3 py-1 text-xs font-medium rounded-full border border-border bg-background text-muted">
            {t("status.pending")}
          </span>
        );
      case "failed":
        return (
          <span className="px-3 py-1 text-xs font-medium rounded-full border border-red-500/50 bg-red-500/10 text-red-600">
            {t("status.failed")}
          </span>
        );
      default:
        return null;
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case "pledge":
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
      case "pledge":
        return "text-green-600 bg-green-500/10";
      case "withdrawal":
        return "text-blue-600 bg-blue-500/10";
      case "refund":
        return "text-purple-600 bg-purple-500/10";
      default:
        return "text-muted bg-background";
    }
  };

  const handleViewReceipt = (receiptUrl: string) => {
    window.open(receiptUrl, "_blank");
  };

  return (
    <div className="rounded-2xl border border-border bg-[var(--surface)] p-6 shadow-sm">
      <div className="mb-6">
        <h2 className="text-xl font-bold text-foreground mb-1">
          {t("title")}
        </h2>
        <p className="text-sm text-muted mb-4">{t("description")}</p>

        {/* Filter */}
        <div className="flex items-center gap-2">
          {(["all", "pledge", "withdrawal", "refund"] as const).map(
            (filterType) => (
              <button
                key={filterType}
                onClick={() => setFilter(filterType)}
                className={`px-3 py-1.5 text-sm font-medium rounded-lg transition-colors ${
                  filter === filterType
                    ? "border border-[var(--accent)] bg-[var(--accent)]/10 text-accent"
                    : "border border-border bg-background text-foreground hover:bg-[var(--surface)]"
                }`}
              >
                {t(`filters.${filterType}`)}
              </button>
            ),
          )}
        </div>
      </div>

      <div className="space-y-4">
        {filteredHistory.map((item) => (
          <div
            key={item.id}
            className="p-5 rounded-xl border border-border bg-background hover:bg-[var(--surface)] transition-colors"
          >
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-start gap-4 flex-1">
                <div
                  className={`h-12 w-12 rounded-lg flex items-center justify-center flex-shrink-0 ${getTypeColor(item.type)}`}
                >
                  <Icon name={getTypeIcon(item.type)} size={24} />
                </div>
                <div className="flex-1">
                  <div className="font-semibold text-foreground mb-1">
                    {item.description}
                  </div>
                  <div className="text-sm text-muted space-y-1">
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
                  <div
                    className={`font-bold text-lg ${
                      item.type === "withdrawal"
                        ? "text-red-600"
                        : "text-green-600"
                    }`}
                  >
                    {item.type === "withdrawal" ? "-" : "+"}
                    {format(Math.abs(item.amount))}
                  </div>
                </div>
                {getStatusBadge(item.status)}
              </div>
            </div>

            {/* Receipt Section */}
            {item.receipt ? (
              <div className="mt-4 pt-4 border-t border-border">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="h-8 w-8 rounded-lg bg-green-500/10 flex items-center justify-center">
                      <Icon name="file" size={16} className="text-green-600" />
                    </div>
                    <div>
                      <div className="text-sm font-medium text-foreground">
                        {t("receiptAvailable")}
                      </div>
                      <div className="text-xs text-muted">
                        {t("receiptUploaded", {
                          fileName: item.receipt.fileName,
                          date: formatDate(item.receipt.uploadedAt),
                        })}
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={() => handleViewReceipt(item.receipt!.url)}
                    className="inline-flex items-center gap-2 px-3 py-1.5 text-sm font-medium rounded-lg border border-border bg-[var(--surface)] hover:bg-background transition-colors"
                  >
                    <Icon name="download" size={16} />
                    {t("viewReceipt")}
                  </button>
                </div>
              </div>
            ) : (
              <div className="mt-4 pt-4 border-t border-border">
                <div className="flex items-center gap-2 text-sm text-muted">
                  <Icon name="alert-circle" size={16} />
                  <span>{t("receiptNotAvailable")}</span>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {filteredHistory.length === 0 && (
        <div className="text-center py-12">
          <Icon name="activity" size={48} className="text-muted mx-auto mb-4" />
          <p className="text-muted">{t("emptyFilter")}</p>
        </div>
      )}
    </div>
  );
}
