/**
 * Pledge Modal Component
 * Modal for confirming pledge
 */

"use client";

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
  onConfirmPledge,
  onBackToAmountInput,
}: PledgeModalProps) {
  // Minimum pledge comes from the lowest reward tier
  const minimumPledge = project.minimumContribution || 0;

  const parsedAmount = parsePledgeAmount(pledgeAmount);
  const isValidAmount = parsedAmount !== null && parsedAmount >= minimumPledge;

  return (
    <Modal
      open={open}
      onOpenChange={onOpenChange}
      title="Support Project"
      subtitle={project.name}
      size="lg"
    >
      <div className="space-y-6">
        {pledgeStatus === null && (
          <>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Pledge Amount (UZS)
                </label>
                <input
                  type="text"
                  value={pledgeAmount}
                  onChange={(e) => onPledgeAmountChange(e.target.value)}
                  placeholder="Enter amount"
                  className="w-full rounded-lg border border-border bg-background px-4 py-3 text-base outline-none focus:border-[var(--foreground)] transition-colors"
                />
                <p className="text-xs text-muted mt-2">
                  Minimum pledge:{" "}
                  <span className="font-semibold text-foreground">
                    {formatCurrency(minimumPledge)}
                  </span>
                </p>
              </div>

              {pledgeAmount && parsedAmount === null && (
                <p className="text-sm text-red-500">
                  Please enter a valid pledge amount greater than 0.
                </p>
              )}
              {parsedAmount !== null && parsedAmount < minimumPledge && (
                <p className="text-sm text-red-500">
                  The minimum pledge for this campaign is{" "}
                  {formatCurrency(minimumPledge)}.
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
                Continue
              </button>
              <button
                onClick={() => onOpenChange(false)}
                className="flex-1 border border-border bg-[var(--surface)] text-foreground px-6 py-3 text-sm font-normal hover:bg-background transition-colors rounded-lg"
              >
                Cancel
              </button>
            </div>
          </>
        )}

        {pledgeStatus === "pending" && (
          <>
            <div className="space-y-4">
              <div className="p-4 rounded-xl border border-border bg-background/50">
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-muted">Pledge Amount</span>
                  <span className="font-semibold text-foreground">
                    {formatCurrency(parsedAmount ?? 0)}
                  </span>
                </div>
                <div className="flex justify-between text-sm pt-2 border-t border-border">
                  <span className="text-muted">Project</span>
                  <span className="font-semibold text-foreground">
                    {project.name}
                  </span>
                </div>
              </div>

              <p className="text-sm text-muted">
                This is a mock pledge simulation. In production, this would
                process a real payment and update your portfolio.
              </p>
            </div>

            <div className="flex gap-4 pt-4">
              <button
                onClick={onConfirmPledge}
                className="flex-1 border border-[var(--foreground)] bg-[var(--foreground)] text-[var(--background)] px-6 py-3 text-sm font-normal hover:opacity-90 transition-opacity rounded-lg"
              >
                Confirm Pledge
              </button>
              <button
                onClick={onBackToAmountInput}
                className="flex-1 border border-border bg-[var(--surface)] text-foreground px-6 py-3 text-sm font-normal hover:bg-background transition-colors rounded-lg"
              >
                Back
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
              Processing Pledge...
            </h3>
            <p className="text-sm text-muted">
              Please wait while we process your pledge.
            </p>
          </div>
        )}
      </div>
    </Modal>
  );
}
