/**
 * Status Filter Component
 * Filter buttons for project status
 */

"use client";

import { motion } from "framer-motion";

interface StatusFilterProps {
  selectedStatus: string;
  onStatusChange: (status: string) => void;
  delay?: number;
}

export function StatusFilter({
  selectedStatus,
  onStatusChange,
  delay = 0,
}: StatusFilterProps) {
  const statuses = [
    { value: "all", label: "All Projects" },
    { value: "Active", label: "Active" },
    { value: "Funded", label: "Funded" },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
      className="flex items-center gap-3"
    >
      {statuses.map((status) => (
        <button
          key={status.value}
          onClick={() => onStatusChange(status.value)}
          className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
            selectedStatus === status.value
              ? "bg-[var(--accent)] text-[var(--accent-contrast)]"
              : "bg-[var(--surface)] border border-[var(--border)] hover:bg-[var(--background)]"
          }`}
        >
          {status.label}
        </button>
      ))}
    </motion.div>
  );
}
