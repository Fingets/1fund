/**
 * Startup Header Component
 * Header with project name, tags, description, and investment info
 */

"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { Icon } from "@/utils/icon-mapping";
import { formatCurrency } from "@/utils/format";
import { formatPercentage } from "@/utils/format";

interface StartupHeaderProps {
  project: {
    id: string;
    name: string;
    shortDescription: string;
  };
  tags: string[];
  portfolioItem?: {
    investedAmount: number;
    equityOwned: number;
  } | null;
  roi: number;
}

export function StartupHeader({
  project,
  tags,
  portfolioItem,
  roi,
}: StartupHeaderProps) {
  return (
    <div className="space-y-6">
      <Link
        href="/investor/history"
        className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[var(--border)] bg-[var(--surface)] text-sm text-[var(--foreground)] hover:border-[var(--accent)] transition-colors"
      >
        <Icon name="left-arrow" size={12} />
        Back to Investment History
      </Link>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="space-y-4"
      >
        <h1 className="text-3xl md:text-4xl font-bold text-[var(--foreground)] underline decoration-2 underline-offset-4">
          {project.name}
        </h1>

        {/* Tags */}
        <div className="flex flex-wrap gap-2">
          {tags.map((tag, index) => (
            <span
              key={index}
              className="bg-[var(--background)] text-[var(--foreground)] px-3 py-1.5 rounded-lg text-xs font-normal border border-[var(--border)]"
            >
              {tag}
            </span>
          ))}
        </div>
      </motion.div>

      <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-6">
        <div className="space-y-4 flex-1">
          <p className="text-base text-[var(--foreground)] max-w-3xl leading-relaxed">
            {project.shortDescription}
          </p>
        </div>
        {portfolioItem && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="p-6 rounded-3xl border border-[var(--border)] bg-[var(--surface)] min-w-[200px] shadow-sm"
          >
            <div className="text-sm text-[var(--muted)] mb-1">
              Your Investment
            </div>
            <div className="text-2xl font-bold text-[var(--foreground)] mb-2">
              {formatCurrency(portfolioItem.investedAmount)}
            </div>
            <div className="text-sm text-[var(--muted)] mb-3">
              {formatPercentage(portfolioItem.equityOwned)} equity
            </div>
            <div className="pt-3 border-t border-[var(--border)]">
              <div className="text-xs text-[var(--muted)] mb-1">
                Estimated ROI
              </div>
              <div className="text-lg font-semibold text-green-600 dark:text-green-400">
                +{roi.toFixed(1)}%
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
