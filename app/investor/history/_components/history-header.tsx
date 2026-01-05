/**
 * Investment History page header component
 * Includes title, description, and export button
 */

"use client";

import { motion } from "framer-motion";
import { Icon } from "@/utils/icon-mapping";

interface HistoryHeaderProps {
  title?: string;
  description?: string;
  onExport: () => void;
}

export function HistoryHeader({
  title = "Investment History",
  description = "View all your investment transactions",
  onExport,
}: HistoryHeaderProps) {
  return (
    <div className="flex items-center justify-between">
      <div>
        <h1 className="text-3xl md:text-4xl font-bold text-[var(--foreground)] mb-2">
          {title}
        </h1>
        <p className="text-[var(--muted)]">{description}</p>
      </div>
      <motion.button
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        onClick={onExport}
        className="flex items-center gap-2 border border-[var(--foreground)] bg-transparent text-[var(--foreground)] px-4 py-2 text-sm font-normal hover:opacity-90 transition-opacity rounded-lg"
      >
        <Icon name="products" size={16} />
        Export CSV
      </motion.button>
    </div>
  );
}
