/**
 * Pledge Modal Component
 * Modal for confirming pledge
 */

"use client";

import { useTranslations } from "next-intl";
import { Wallet, CreditCard } from "lucide-react";
import Modal from "@/components/ui/modal";
import Loader from "@/components/ui/loader";
import { formatCurrency } from "@/utils/format";
import { AllOrNothingBadge } from "@/components/ui/all-or-nothing-badge";
import { parsePledgeAmount } from "../_utils/parse-pledge-amount";
import type {
  Project,
  PledgeStatus,
  PaymentMethod,
} from "../../_types/project.types";

interface PledgeModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  project: Project;
  pledgeAmount: string;
  onPledgeAmountChange: (amount: string) => void;
  pledgeStatus: PledgeStatus;
  /** Lowest valid amount — the chosen tier's price, else the cheapest tier */
  minimumPledge: number;
  paymentMethod: PaymentMethod;
  onPaymentMethodChange: (method: PaymentMethod) => void;
  onConfirmPledge: () => void;
  onBackToAmountInput: () => void;
}

export function PledgeModal({
  open,
  onOpenChange,
  project,
  pledgeAmount,
  onPledgeAmountChange,
  pledgeStatus,
  minimumPledge,
  paymentMethod,
  onPaymentMethodChange,
  onConfirmPledge,
  onBackToAmountInput,
}: PledgeModalProps) {
  const t = useTranslations("supporterProjectDetail.pledgeModal");

  const parsedAmount = parsePledgeAmount(pledgeAmount);
  const isValidAmount = parsedAmount !== null && parsedAmount >= minimumPledge;

  const paymentOptions: {
    value: PaymentMethod;
    label: string;
    hint: string;
    icon: typeof Wallet;
  }[] = [
    {
      value: "payme",
      label: "Payme",
      hint: t("payment.paymeHint"),
      icon: Wallet,
    },
    {
      value: "card",
      label: t("payment.card"),
      hint: t("payment.cardHint"),
      icon: CreditCard,
    },
  ];

  return (
    <Modal
      open={open}
      onOpenChange={onOpenChange}
      title={t("title")}
      subtitle={project.name}
      size="lg"
    >
      <div className="space-y-6">
        {pledgeStatus === null && (
          <>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  {t("amountLabel")}
                </label>
                <input
                  type="text"
                  value={pledgeAmount}
                  onChange={(e) => onPledgeAmountChange(e.target.value)}
                  placeholder={t("amountPlaceholder")}
                  className="w-full rounded-lg border border-border bg-background px-4 py-3 text-base outline-none focus:border-[var(--foreground)] transition-colors"
                />
                <p className="text-xs text-muted mt-2">
                  {t("minimumPledge")}{" "}
                  <span className="font-semibold text-foreground">
                    {formatCurrency(minimumPledge)}
                  </span>
                </p>
              </div>

              {pledgeAmount && parsedAmount === null && (
                <p className="text-sm text-red-500">{t("invalidAmount")}</p>
              )}
              {parsedAmount !== null && parsedAmount < minimumPledge && (
                <p className="text-sm text-red-500">
                  {t("belowMinimum", {
                    amount: formatCurrency(minimumPledge),
                  })}
                </p>
              )}

              <AllOrNothingBadge />
            </div>

            <div className="flex gap-4 pt-4">
              <button
                onClick={onConfirmPledge}
                disabled={!isValidAmount}
                className="flex-1 border border-[var(--foreground)] bg-[var(--foreground)] text-[var(--background)] px-6 py-3 text-sm font-normal hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed rounded-lg"
              >
                {t("continue")}
              </button>
              <button
                onClick={() => onOpenChange(false)}
                className="flex-1 border border-border bg-[var(--surface)] text-foreground px-6 py-3 text-sm font-normal hover:bg-background transition-colors rounded-lg"
              >
                {t("cancel")}
              </button>
            </div>
          </>
        )}

        {pledgeStatus === "pending" && (
          <>
            <div className="space-y-4">
              <div className="p-4 rounded-xl border border-border bg-background/50">
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-muted">{t("review.pledgeAmount")}</span>
                  <span className="font-semibold text-foreground">
                    {formatCurrency(parsedAmount ?? 0)}
                  </span>
                </div>
                <div className="flex justify-between text-sm pt-2 border-t border-border">
                  <span className="text-muted">{t("review.project")}</span>
                  <span className="font-semibold text-foreground">
                    {project.name}
                  </span>
                </div>
              </div>

              {/* Payment method — Payme or a bank card */}
              <div className="space-y-2">
                <p className="text-sm font-medium text-foreground">
                  {t("payment.title")}
                </p>
                <div
                  role="radiogroup"
                  aria-label={t("payment.title")}
                  className="grid grid-cols-1 gap-3 sm:grid-cols-2"
                >
                  {paymentOptions.map((option) => {
                    const selected = paymentMethod === option.value;
                    const OptionIcon = option.icon;
                    return (
                      <button
                        key={option.value}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        onClick={() => onPaymentMethodChange(option.value)}
                        className={
                          "flex items-start gap-3 rounded-xl border p-3 text-left transition-colors " +
                          (selected
                            ? "border-[var(--foreground)] bg-background"
                            : "border-border hover:bg-background/60")
                        }
                      >
                        <OptionIcon
                          size={20}
                          className="mt-0.5 shrink-0 text-foreground"
                        />
                        <span className="min-w-0">
                          <span className="block text-sm font-semibold text-foreground">
                            {option.label}
                          </span>
                          <span className="block text-xs text-muted">
                            {option.hint}
                          </span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <p className="text-sm text-muted">{t("review.mockNote")}</p>
            </div>

            <div className="flex gap-4 pt-4">
              <button
                onClick={onConfirmPledge}
                className="flex-1 border border-[var(--foreground)] bg-[var(--foreground)] text-[var(--background)] px-6 py-3 text-sm font-normal hover:opacity-90 transition-opacity rounded-lg"
              >
                {t("review.confirm")}
              </button>
              <button
                onClick={onBackToAmountInput}
                className="flex-1 border border-border bg-[var(--surface)] text-foreground px-6 py-3 text-sm font-normal hover:bg-background transition-colors rounded-lg"
              >
                {t("review.back")}
              </button>
            </div>
          </>
        )}

        {pledgeStatus === "processing" && (
          <div className="text-center py-8">
            <div className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-[var(--accent)]/10 mb-4">
              <Loader size={32} />
            </div>
            <h3 className="text-lg font-semibold text-foreground mb-2">
              {t("processing.title")}
            </h3>
            <p className="text-sm text-muted">{t("processing.body")}</p>
          </div>
        )}
      </div>
    </Modal>
  );
}
