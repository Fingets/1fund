/**
 * Payment Section Component
 * Shows payment details and receipt
 */

"use client";

import { motion } from "framer-motion";
import { useTranslations } from "next-intl";
import { Icon } from "@/utils/icon-mapping";
import { formatDate } from "@/utils/date";
import { useCurrency } from "@/hooks/use-currency";
import type { Transaction } from "../../_types/history.types";

interface PaymentSectionProps {
  transaction: Transaction;
}

export function PaymentSection({ transaction }: PaymentSectionProps) {
  const t = useTranslations("supporterRewards.detail.payment");
  const { format } = useCurrency();
  const { payment } = transaction;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.1 }}
      className="space-y-4"
    >
      <h2 className="text-2xl font-bold text-foreground">{t("title")}</h2>

      <div className="p-6 rounded-xl border border-border bg-background/50 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <div className="text-sm text-muted">{t("method")}</div>
            <div className="text-lg font-semibold text-foreground mt-1">
              {payment.method}
            </div>
          </div>

          <div>
            <div className="text-sm text-muted">{t("transactionRef")}</div>
            <div className="text-lg font-mono text-foreground mt-1">
              {payment.transactionRef || (
                <span className="text-muted">{t("pending")}</span>
              )}
            </div>
          </div>

          <div>
            <div className="text-sm text-muted">{t("amount")}</div>
            <div className="text-lg font-semibold text-foreground mt-1">
              {format(transaction.amount)}
            </div>
          </div>

          <div>
            <div className="text-sm text-muted">{t("paymentDate")}</div>
            <div className="text-lg font-semibold text-foreground mt-1">
              {payment.paidAt ? (
                formatDate(payment.paidAt)
              ) : (
                <span className="text-muted">{t("pending")}</span>
              )}
            </div>
          </div>
        </div>

        {payment.receiptUrl && (
          <div className="pt-4 border-t border-border">
            <a
              href={payment.receiptUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-accent hover:underline"
            >
              <Icon name="file" size={20} />
              <span>{t("viewReceipt")}</span>
            </a>
          </div>
        )}
      </div>
    </motion.div>
  );
}
