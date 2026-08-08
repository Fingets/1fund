/**
 * Reserve-Interest Modal Component
 * Modal for reserving interest in a campaign — no payment is collected.
 */

"use client";

import { useTranslations } from "next-intl";
import Modal from "@/components/ui/modal";
import Loader from "@/components/ui/loader";
import { formatCurrency } from "@/utils/format";
import { AllOrNothingBadge } from "@/components/ui/all-or-nothing-badge";
import { parsePledgeAmount } from "../_utils/parse-pledge-amount";
import type { Project, PledgeStatus } from "../../_types/project.types";

interface PledgeModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  project: Project;
  pledgeAmount: string;
  onPledgeAmountChange: (amount: string) => void;
  pledgeStatus: PledgeStatus;
  /** Lowest valid amount — the chosen tier's price, else the cheapest tier */
  minimumPledge: number;
  onConfirmPledge: () => void;
  onBackToAmountInput: () => void;
  /** True when the supporter already holds an active reservation here — the
      flow updates it in place (ADR-016) and the copy must say so. */
  isUpdate?: boolean;
  /** The existing reservation's amount, for the update note */
  currentAmount?: number;
}

export function PledgeModal({
  open,
  onOpenChange,
  project,
  pledgeAmount,
  onPledgeAmountChange,
  pledgeStatus,
  minimumPledge,
  onConfirmPledge,
  onBackToAmountInput,
  isUpdate = false,
  currentAmount,
}: PledgeModalProps) {
  const t = useTranslations("supporterProjectDetail.pledgeModal");

  const parsedAmount = parsePledgeAmount(pledgeAmount);
  const isValidAmount = parsedAmount !== null && parsedAmount >= minimumPledge;

  return (
    <Modal
      open={open}
      onOpenChange={onOpenChange}
      title={isUpdate ? t("updateTitle") : t("title")}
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

              {isUpdate && currentAmount !== undefined && (
                <p className="rounded-lg border border-[var(--accent)]/40 bg-[var(--accent)]/5 px-3 py-2 text-sm text-muted">
                  {t("updatingNote", { amount: formatCurrency(currentAmount) })}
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

              {/* No money is collected — reservation-only launch */}
              <p className="text-sm text-muted">{t("review.noPaymentNote")}</p>
            </div>

            <div className="flex gap-4 pt-4">
              <button
                onClick={onConfirmPledge}
                className="flex-1 border border-[var(--foreground)] bg-[var(--foreground)] text-[var(--background)] px-6 py-3 text-sm font-normal hover:opacity-90 transition-opacity rounded-lg"
              >
                {isUpdate ? t("review.confirmUpdate") : t("review.confirm")}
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
