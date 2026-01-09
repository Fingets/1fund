/**
 * Investment Modal Component
 * Modal for confirming investment
 */

"use client";

import Modal from "@/components/ui/modal";
import { Icon } from "@/utils/icon-mapping";
import Loader from "@/components/ui/loader";
import { formatCurrency } from "@/utils/format";
import type { Project, InvestmentStatus } from "../../_types/project.types";

interface InvestmentModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  project: Project;
  investmentAmount: string;
  onInvestmentAmountChange: (amount: string) => void;
  investmentStatus: InvestmentStatus;
  onConfirmInvestment: () => void;
  onBackToAmountInput: () => void;
}

export function InvestmentModal({
  open,
  onOpenChange,
  project,
  investmentAmount,
  onInvestmentAmountChange,
  investmentStatus,
  onConfirmInvestment,
  onBackToAmountInput,
}: InvestmentModalProps) {
  const isValidAmount = investmentAmount && parseFloat(investmentAmount) > 0;

  // Calculate minimum investment based on project type
  const getMinimumInvestment = () => {
    if (project.fundingType === "equity") {
      // For equity projects: funding goal divided by 30 (max 30 investors)
      return project.fundingGoal / 30;
    }
    // For other project types, use minimumContribution if available
    return project.minimumContribution || 0;
  };

  const minimumInvestment = getMinimumInvestment();

  return (
    <Modal
      open={open}
      onOpenChange={onOpenChange}
      title="Invest in Project"
      subtitle={project.name}
      size="lg"
    >
      <div className="space-y-6">
        {investmentStatus === null && (
          <>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-[var(--foreground)] mb-2">
                  Investment Amount (UZS)
                </label>
                <input
                  type="text"
                  value={investmentAmount}
                  onChange={(e) => onInvestmentAmountChange(e.target.value)}
                  placeholder="Enter amount"
                  className="w-full rounded-lg border border-[var(--border)] bg-[var(--background)] px-4 py-3 text-base outline-none focus:border-[var(--foreground)] transition-colors"
                />
                <p className="text-xs text-[var(--muted)] mt-2">
                  Minimum investment: <span className="font-semibold text-[var(--foreground)]">{formatCurrency(minimumInvestment)}</span>
                </p>
              </div>

              {investmentAmount && !isValidAmount && (
                <p className="text-sm text-red-500">
                  Please enter a valid investment amount greater than 0.
                </p>
              )}
            </div>

            <div className="flex gap-4 pt-4">
              <button
                onClick={onConfirmInvestment}
                disabled={!isValidAmount}
                className="flex-1 border border-[var(--foreground)] bg-[var(--foreground)] text-[var(--background)] px-6 py-3 text-sm font-normal hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed rounded-lg"
              >
                Continue
              </button>
              <button
                onClick={() => onOpenChange(false)}
                className="flex-1 border border-[var(--border)] bg-[var(--surface)] text-[var(--foreground)] px-6 py-3 text-sm font-normal hover:bg-[var(--background)] transition-colors rounded-lg"
              >
                Cancel
              </button>
            </div>
          </>
        )}

        {investmentStatus === "pending" && (
          <>
            <div className="space-y-4">
              <div className="p-4 rounded-xl border border-[var(--border)] bg-[var(--background)]/50">
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-[var(--muted)]">Investment Amount</span>
                  <span className="font-semibold text-[var(--foreground)]">
                    {formatCurrency(parseFloat(investmentAmount))}
                  </span>
                </div>
                <div className="flex justify-between text-sm pt-2 border-t border-[var(--border)]">
                  <span className="text-[var(--muted)]">Project</span>
                  <span className="font-semibold text-[var(--foreground)]">
                    {project.name}
                  </span>
                </div>
              </div>

              <p className="text-sm text-[var(--muted)]">
                This is a mock investment simulation. In production, this would
                process a real payment and update your portfolio.
              </p>
            </div>

            <div className="flex gap-4 pt-4">
              <button
                onClick={onConfirmInvestment}
                className="flex-1 border border-[var(--foreground)] bg-[var(--foreground)] text-[var(--background)] px-6 py-3 text-sm font-normal hover:opacity-90 transition-opacity rounded-lg"
              >
                Confirm Investment
              </button>
              <button
                onClick={onBackToAmountInput}
                className="flex-1 border border-[var(--border)] bg-[var(--surface)] text-[var(--foreground)] px-6 py-3 text-sm font-normal hover:bg-[var(--background)] transition-colors rounded-lg"
              >
                Back
              </button>
            </div>
          </>
        )}

        {investmentStatus === "processing" && (
          <div className="text-center py-8">
            <div className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-[var(--accent)]/10 mb-4">
              <Loader size={32} />
            </div>
            <h3 className="text-lg font-semibold text-[var(--foreground)] mb-2">
              Processing Investment...
            </h3>
            <p className="text-sm text-[var(--muted)]">
              Please wait while we process your investment.
            </p>
          </div>
        )}

        {investmentStatus === "confirmed" && (
          <div className="text-center py-8">
            <div className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-green-500/10 mb-4">
              <Icon name="check" size={32} className="text-green-500" />
            </div>
            <h3 className="text-lg font-semibold text-[var(--foreground)] mb-2">
              Investment Confirmed!
            </h3>
            <p className="text-sm text-[var(--muted)]">
              Your investment has been successfully processed.
            </p>
          </div>
        )}
      </div>
    </Modal>
  );
}
