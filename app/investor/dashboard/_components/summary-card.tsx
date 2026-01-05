/**
 * Summary Card Component
 * Displays a key metric with icon, label, and optional change indicator
 */

"use client";

import { motion } from "framer-motion";
import { Icon } from "@/utils/icon-mapping";

interface SummaryCardProps {
  icon: string;
  value: string;
  label: string;
  change?: string;
  trend?: "up" | "down";
  className?: string;
}

export function SummaryCard({
  icon,
  value,
  label,
  change,
  trend,
  className = "",
}: SummaryCardProps) {
  return (
    <motion.div
      whileHover={{ scale: 1.02, y: -2 }}
      className={`rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-sm flex flex-col gap-3 ${className}`}
    >
      {/* Top row: Label and Icon */}
      <div className="flex items-start justify-between">
        <div className="text-xs font-medium text-[var(--muted)] uppercase tracking-wide">
          {label}
        </div>
        <div className="h-10 w-10 rounded-lg bg-[var(--foreground)]/5 flex items-center justify-center">
          <Icon name={icon} size={20} className="text-[var(--foreground)]" />
        </div>
      </div>

      {/* Value with change indicator */}
      <div className="flex items-baseline justify-between">
        <div className="text-3xl font-bold text-[var(--foreground)] leading-tight">
          {value}
        </div>
        {change && (
          <span
            className={`text-sm font-semibold flex items-center gap-1 ${
              trend === "up" ? "text-green-600" : "text-red-600"
            }`}
          >
            {trend === "up" ? "↑" : "↓"} {change}
          </span>
        )}
      </div>
    </motion.div>
  );
}
