/**
 * Pledge Calculator Component
 * Form for choosing a pledge amount and supporting the campaign
 */

"use client";

import { motion } from "framer-motion";
import { AllOrNothingBadge } from "@/components/ui/all-or-nothing-badge";
import type { Project } from "../../_types/project.types";

interface PledgeCalculatorProps {
  pledgeAmount: string;
  onPledgeAmountChange: (amount: string) => void;
  onPledge: () => void;
  isPledgeDisabled: boolean;
  delay?: number;
}

export function PledgeCalculator({
  pledgeAmount,
  onPledgeAmountChange,
  onPledge,
  isPledgeDisabled,
  delay = 0.4,
}: PledgeCalculatorProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay }}
      className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm"
    >
      <h2 className="text-lg font-semibold text-[var(--foreground)] mb-6">
        Support This Campaign
      </h2>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Input Section */}
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-[var(--foreground)] mb-2">
              Pledge Amount (UZS)
            </label>
            <input
              type="text"
              value={pledgeAmount}
              onChange={(e) => onPledgeAmountChange(e.target.value)}
              placeholder="Enter amount"
              className="w-full rounded-lg border border-[var(--border)] bg-[var(--background)] px-4 py-3 text-base outline-none focus:border-[var(--foreground)] transition-colors"
            />
          </div>

          <button
            onClick={onPledge}
            disabled={isPledgeDisabled}
            className="w-full border border-[var(--foreground)] bg-[var(--foreground)] text-[var(--background)] px-6 py-3 text-sm font-normal hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed rounded-lg"
          >
            Support This Campaign
          </button>

          <AllOrNothingBadge className="w-full justify-center" />
        </div>
      </div>
    </motion.div>
  );
}
