/**
 * Strategic Roadmap Section Component
 * Displays quarterly plans and goals
 */

"use client";

import { motion } from "framer-motion";
import { Icon } from "@/utils/icon-mapping";
import { formatCurrency } from "@/utils/format";
import type { Plan } from "../_types/startup.types";

interface StrategicRoadmapSectionProps {
  plans: Plan[];
  delay?: number;
}

export function StrategicRoadmapSection({
  plans,
  delay = 0.4,
}: StrategicRoadmapSectionProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay }}
      className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm"
    >
      <h3 className="text-lg font-bold text-[var(--foreground)] mb-6">
        Strategic Roadmap & Next Plans
      </h3>
      <div className="space-y-6">
        {plans.map((plan, index) => (
          <div
            key={index}
            className="p-5 rounded-2xl border border-[var(--border)] bg-[var(--background)]/50"
          >
            <div className="flex items-start justify-between mb-4">
              <div>
                <div className="text-base font-bold text-[var(--foreground)] mb-1">
                  {plan.quarter}
                </div>
                <div className="text-xs text-[var(--muted)]">
                  Budget: {formatCurrency(plan.budget)}
                </div>
              </div>
            </div>
            <ul className="space-y-2">
              {plan.goals.map((goal, goalIndex) => (
                <li key={goalIndex} className="flex items-start gap-3 text-sm">
                  <Icon
                    name="check"
                    size={16}
                    className="text-[var(--accent)] mt-0.5 flex-shrink-0"
                  />
                  <span className="text-[var(--foreground)] leading-relaxed">
                    {goal}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </motion.div>
  );
}
