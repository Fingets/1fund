/**
 * Strategic Roadmap & Next Plans Component
 * Displays quarterly plans and goals
 */

"use client";

import { motion } from "framer-motion";
import { Icon } from "@/utils/icon-mapping";
import { formatCurrency } from "@/utils/format";
import type { Plan } from "../_types/project-growth.types";

interface StrategicRoadmapSectionProps {
  plans: Plan[];
  delay?: number;
}

export function StrategicRoadmapSection({
  plans,
  delay = 0.5,
}: StrategicRoadmapSectionProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay }}
      className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm"
    >
      <h3 className="text-base font-bold text-[var(--foreground)] mb-4">
        Strategic Roadmap & Next Plans
      </h3>
      <div className="space-y-3">
        {plans.map((plan, index) => (
          <div
            key={index}
            className="p-3 rounded-lg border border-[var(--border)] bg-[var(--background)]/50"
          >
            <div className="flex items-center justify-between mb-2">
              <div className="text-sm font-bold text-[var(--foreground)]">
                {plan.quarter}
              </div>
              <div className="text-xs text-[var(--muted)]">
                {formatCurrency(plan.budget)}
              </div>
            </div>
            <ul className="space-y-1">
              {plan.goals.slice(0, 3).map((goal, goalIndex) => (
                <li key={goalIndex} className="flex items-start gap-2 text-xs">
                  <Icon
                    name="check"
                    size={12}
                    className="text-[var(--accent)] mt-0.5 flex-shrink-0"
                  />
                  <span className="text-[var(--foreground)] leading-relaxed">
                    {goal}
                  </span>
                </li>
              ))}
              {plan.goals.length > 3 && (
                <li className="text-xs text-[var(--muted)] pl-4">
                  +{plan.goals.length - 3} more goals
                </li>
              )}
            </ul>
          </div>
        ))}
      </div>
    </motion.div>
  );
}
