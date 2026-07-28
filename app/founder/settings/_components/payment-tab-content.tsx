/**
 * Payment Tab Content Component
 * Shows payment methods and payment history with bank withdrawals and receipts
 */

"use client";

import { useState, type FC } from "react";
import { motion } from "framer-motion";
import { useTranslations } from "next-intl";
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

// `loading` stays in the props type for the settings page that passes it, but
// this PAYMENTS_ENABLED-gated mock surface renders local data and ignores it.
export const PaymentTabContent: FC<PaymentTabContentProps> = () => {
  const t = useTranslations("founderSettings.payment");
  const [paymentHistory] = useState<PaymentHistoryItem[]>(mockPaymentHistory);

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
      <PaymentMethodsSection />

      {/* Payment History */}
      <div className="rounded-2xl border border-border bg-[var(--surface)] p-6 shadow-sm">
        <div className="mb-6">
          <h2 className="text-xl font-bold text-foreground mb-1">
            {t("history.title")}
          </h2>
          <p className="text-sm text-muted">{t("history.description")}</p>
        </div>

        <div className="space-y-4">
          {paymentHistory.map((item) => (
            <div
              key={item.id}
              className="p-5 rounded-xl border border-border bg-background hover:bg-[var(--surface)] transition-colors"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-start gap-4 flex-1">
                  <div className="h-12 w-12 rounded-lg bg-blue-500/10 flex items-center justify-center flex-shrink-0">
                    <Icon name="arrow-up" size={24} className="text-blue-600" />
                  </div>
                  <div className="flex-1">
                    <div className="font-semibold text-foreground mb-1">
                      {item.description}
                    </div>
                    <div className="text-sm text-muted space-y-1">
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
                    <div className="font-bold text-lg text-foreground">
                      {formatCurrency(item.amount)}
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
                        <Icon
                          name="file"
                          size={16}
                          className="text-green-600"
                        />
                      </div>
                      <div>
                        <div className="text-sm font-medium text-foreground">
                          {t("history.receiptAvailable")}
                        </div>
                        <div className="text-xs text-muted">
                          {t("history.receiptUploaded", {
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
                      {t("history.viewReceipt")}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="mt-4 pt-4 border-t border-border">
                  <div className="flex items-center gap-2 text-sm text-muted">
                    <Icon name="alert-circle" size={16} />
                    <span>{t("history.receiptNotUploaded")}</span>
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
              className="text-muted mx-auto mb-4"
            />
            <p className="text-muted">{t("history.empty")}</p>
          </div>
        )}
      </div>
    </motion.div>
  );
};
