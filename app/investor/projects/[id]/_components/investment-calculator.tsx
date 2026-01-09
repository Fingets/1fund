/**
 * Investment Calculator Component
 * Form for calculating and initiating investments
 */

"use client";

import { motion } from "framer-motion";
import type { Project } from "../../_types/project.types";

interface InvestmentCalculatorProps {
  investmentAmount: string;
  onInvestmentAmountChange: (amount: string) => void;
  onInvest: () => void;
  isInvestDisabled: boolean;
  delay?: number;
}

export function InvestmentCalculator({
  investmentAmount,
  onInvestmentAmountChange,
  onInvest,
  isInvestDisabled,
  delay = 0.4,
}: InvestmentCalculatorProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay }}
      className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm"
    >
      <h2 className="text-lg font-semibold text-[var(--foreground)] mb-6">
        Investment Calculator
      </h2>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Input Section */}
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
          </div>

          <button
            onClick={onInvest}
            disabled={isInvestDisabled}
            className="w-full border border-[var(--foreground)] bg-[var(--foreground)] text-[var(--background)] px-6 py-3 text-sm font-normal hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed rounded-lg"
          >
            Invest Now
          </button>
        </div>
      </div>
    </motion.div>
  );
}
