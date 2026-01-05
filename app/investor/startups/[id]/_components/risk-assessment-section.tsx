/**
 * Risk Assessment Section Component
 * Displays risk assessment cards
 */

"use client";

import { motion } from "framer-motion";
import type { Risk } from "../_types/startup.types";

interface RiskAssessmentSectionProps {
  risks: Risk[];
  delay?: number;
}

export function RiskAssessmentSection({
  risks,
  delay = 0.6,
}: RiskAssessmentSectionProps) {
  const getRiskColor = (level: Risk["level"]) => {
    switch (level) {
      case "Low":
        return "border-[var(--accent)] bg-[var(--accent)]/10 text-[var(--accent)]";
      case "Medium":
        return "border-yellow-500/50 bg-yellow-500/10 text-yellow-600 dark:text-yellow-400";
      case "High":
        return "border-red-500/50 bg-red-500/10 text-red-600 dark:text-red-400";
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay }}
      className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm"
    >
      <h3 className="text-lg font-bold text-[var(--foreground)] mb-4">
        Risk Assessment
      </h3>
      <div className="space-y-3">
        {risks.map((risk, index) => (
          <div
            key={index}
            className="p-3 rounded-2xl border border-[var(--border)] bg-[var(--background)]/50"
          >
            <div className="flex items-center justify-between mb-1">
              <span className="text-sm font-semibold text-[var(--foreground)]">
                {risk.type}
              </span>
              <span
                className={`text-xs px-2 py-0.5 rounded border ${getRiskColor(risk.level)}`}
              >
                {risk.level}
              </span>
            </div>
            <p className="text-xs text-[var(--muted)]">{risk.description}</p>
          </div>
        ))}
      </div>
    </motion.div>
  );
}
