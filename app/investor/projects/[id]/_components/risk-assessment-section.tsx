/**
 * Risk Assessment Component
 * Displays project risks with levels
 */

"use client";

import { motion } from "framer-motion";
import type { Risk } from "../_types/project-growth.types";

interface RiskAssessmentSectionProps {
  risks: Risk[];
  delay?: number;
}

export function RiskAssessmentSection({
  risks,
  delay = 0.6,
}: RiskAssessmentSectionProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay }}
      className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm"
    >
      <h3 className="text-base font-bold text-[var(--foreground)] mb-4">
        Risk Assessment
      </h3>
      <div className="space-y-2">
        {risks.map((risk, index) => (
          <div
            key={index}
            className="p-2.5 rounded-lg border border-[var(--border)] bg-[var(--background)]/50"
          >
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs font-semibold text-[var(--foreground)]">
                {risk.type}
              </span>
              <span
                className={`text-xs px-1.5 py-0.5 rounded border ${
                  risk.level === "Low"
                    ? "border-[var(--accent)] bg-[var(--accent)]/10 text-[var(--accent)]"
                    : risk.level === "Medium"
                      ? "border-yellow-500/50 bg-yellow-500/10 text-yellow-600 dark:text-yellow-400"
                      : "border-red-500/50 bg-red-500/10 text-red-600 dark:text-red-400"
                }`}
              >
                {risk.level}
              </span>
            </div>
            <p className="text-xs text-[var(--muted)] line-clamp-2">
              {risk.description}
            </p>
          </div>
        ))}
      </div>
    </motion.div>
  );
}
