/**
 * Payment Tab Content Component
 * Contains payment methods and payment history
 */

"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Icon } from "@/utils/icon-mapping";
import { formatCurrency } from "@/utils/format";
import { formatDate } from "@/utils/date";

interface PaymentMethod {
  id: string;
  type: "card" | "bank";
  last4: string;
  brand?: string;
  bankName?: string;
  expiryMonth?: number;
  expiryYear?: number;
  isDefault: boolean;
}

interface PaymentHistoryItem {
  id: string;
  date: string;
  description: string;
  amount: number;
  type: "withdrawal" | "deposit" | "fee";
  status: "completed" | "pending" | "failed";
  projectName?: string;
}

interface PaymentTabContentProps {
  loading?: boolean;
}

const mockPaymentMethods: PaymentMethod[] = [
  {
    id: "1",
    type: "card",
    last4: "4242",
    brand: "Visa",
    expiryMonth: 12,
    expiryYear: 2025,
    isDefault: true,
  },
  {
    id: "2",
    type: "bank",
    last4: "7890",
    bankName: "Chase Bank",
    isDefault: false,
  },
];

const mockPaymentHistory: PaymentHistoryItem[] = [
  {
    id: "1",
    date: "2024-06-15T10:30:00Z",
    description: "Funds withdrawal",
    amount: 50000,
    type: "withdrawal",
    status: "completed",
  },
  {
    id: "2",
    date: "2024-06-10T14:20:00Z",
    description: "Investment received - EcoTech Solutions",
    amount: 325000,
    type: "deposit",
    status: "completed",
    projectName: "EcoTech Solutions",
  },
  {
    id: "3",
    date: "2024-06-05T09:15:00Z",
    description: "Platform fee",
    amount: -500,
    type: "fee",
    status: "completed",
  },
  {
    id: "4",
    date: "2024-06-01T16:45:00Z",
    description: "Funds withdrawal",
    amount: 25000,
    type: "withdrawal",
    status: "pending",
  },
];

export function PaymentTabContent({
  loading: externalLoading,
}: PaymentTabContentProps) {
  const [paymentMethods, setPaymentMethods] =
    useState<PaymentMethod[]>(mockPaymentMethods);
  const [paymentHistory] = useState<PaymentHistoryItem[]>(mockPaymentHistory);

  const handleSetDefault = (id: string) => {
    setPaymentMethods(
      paymentMethods.map((method) => ({
        ...method,
        isDefault: method.id === id,
      })),
    );
  };

  const handleRemoveMethod = (id: string) => {
    setPaymentMethods(paymentMethods.filter((method) => method.id !== id));
  };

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
          <span className="px-3 py-1 text-xs font-medium rounded-full border border-red-500/50 bg-red-500/10 text-red-600 dark:text-red-400">
            Failed
          </span>
        );
      default:
        return null;
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case "withdrawal":
        return "arrow-up";
      case "deposit":
        return "arrow-down";
      case "fee":
        return "billing";
      default:
        return "activity";
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      {/* Payment Methods */}
      <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-xl font-bold text-[var(--foreground)] mb-1">
              Payment Methods
            </h2>
            <p className="text-sm text-[var(--muted)]">
              Manage your payment methods for receiving funds
            </p>
          </div>
          <button className="inline-flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-2 text-sm font-medium hover:bg-[var(--background)] transition-colors">
            <Icon name="plus" size={16} />
            Add Method
          </button>
        </div>

        <div className="space-y-4">
          {paymentMethods.map((method) => (
            <div
              key={method.id}
              className="flex items-center justify-between p-4 rounded-xl border border-[var(--border)] bg-[var(--background)]"
            >
              <div className="flex items-center gap-4">
                <div className="h-12 w-12 rounded-lg bg-[var(--accent)]/10 flex items-center justify-center">
                  <Icon
                    name={method.type === "card" ? "billing" : "bank"}
                    size={24}
                    className="text-[var(--accent)]"
                  />
                </div>
                <div>
                  {method.type === "card" ? (
                    <>
                      <div className="font-semibold text-[var(--foreground)]">
                        {method.brand} •••• {method.last4}
                      </div>
                      <div className="text-sm text-[var(--muted)]">
                        Expires {method.expiryMonth}/{method.expiryYear}
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="font-semibold text-[var(--foreground)]">
                        {method.bankName}
                      </div>
                      <div className="text-sm text-[var(--muted)]">
                        Account •••• {method.last4}
                      </div>
                    </>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-3">
                {method.isDefault && (
                  <span className="px-3 py-1 text-xs font-medium rounded-full border border-[var(--accent)] bg-[var(--accent)]/10 text-[var(--accent)]">
                    Default
                  </span>
                )}
                {!method.isDefault && (
                  <button
                    onClick={() => handleSetDefault(method.id)}
                    className="text-sm text-[var(--accent)] hover:underline"
                  >
                    Set as Default
                  </button>
                )}
                <button
                  onClick={() => handleRemoveMethod(method.id)}
                  className="p-2 rounded-lg hover:bg-[var(--surface)] transition-colors"
                  title="Remove"
                >
                  <Icon
                    name="trash"
                    size={18}
                    className="text-[var(--muted)]"
                  />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Payment History */}
      <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm">
        <div className="mb-6">
          <h2 className="text-xl font-bold text-[var(--foreground)] mb-1">
            Payment History
          </h2>
          <p className="text-sm text-[var(--muted)]">
            View all your payment transactions
          </p>
        </div>

        <div className="space-y-3">
          {paymentHistory.map((item) => (
            <div
              key={item.id}
              className="flex items-center justify-between p-4 rounded-xl border border-[var(--border)] bg-[var(--background)] hover:bg-[var(--surface)] transition-colors"
            >
              <div className="flex items-center gap-4">
                <div className="h-10 w-10 rounded-lg bg-[var(--accent)]/10 flex items-center justify-center">
                  <Icon
                    name={getTypeIcon(item.type)}
                    size={20}
                    className={`${
                      item.type === "deposit"
                        ? "text-green-600 dark:text-green-400"
                        : item.type === "withdrawal"
                          ? "text-blue-600 dark:text-blue-400"
                          : "text-[var(--muted)]"
                    }`}
                  />
                </div>
                <div>
                  <div className="font-semibold text-[var(--foreground)]">
                    {item.description}
                  </div>
                  <div className="text-sm text-[var(--muted)]">
                    {formatDate(item.date)}
                    {item.projectName && ` • ${item.projectName}`}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="text-right">
                  <div
                    className={`font-semibold ${
                      item.amount > 0
                        ? "text-green-600 dark:text-green-400"
                        : "text-[var(--foreground)]"
                    }`}
                  >
                    {item.amount > 0 ? "+" : ""}
                    {formatCurrency(Math.abs(item.amount))}
                  </div>
                </div>
                {getStatusBadge(item.status)}
              </div>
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
