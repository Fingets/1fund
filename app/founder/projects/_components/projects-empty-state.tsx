/**
 * Projects Empty State Component
 * Displays when no projects are found
 */

"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { Icon } from "@/utils/icon-mapping";

interface ProjectsEmptyStateProps {
  statusFilter: string; // Keeping name for backward compatibility, but it's actually fundingTypeFilter
}

export function ProjectsEmptyState({ statusFilter }: ProjectsEmptyStateProps) {
  const getFundingTypeLabel = (type: string) => {
    if (type === "all") return "all";
    if (type === "equity") return "equity";
    if (type === "crowdfunding") return "crowdfunding";
    if (type === "reward-based") return "reward-based";
    return type;
  };

  return (
    <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-12 text-center">
      <div className="mx-auto flex max-w-xl flex-col items-center gap-4">
        <div className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-[var(--accent)]/10">
          <Icon name="empty" size={32} />
        </div>
        <div className="text-2xl font-semibold">No projects found</div>
        <div className="text-[var(--foreground)]/70 text-sm">
          {statusFilter === "all"
            ? "Create your first project to get started"
            : `No ${getFundingTypeLabel(statusFilter).replace("-", " ")} projects found`}
        </div>
        {statusFilter === "all" && (
          <Link href="/founder/projects/create" className="mt-4">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="px-6 py-3 rounded-xl bg-[var(--accent)] text-[var(--accent-contrast)] font-semibold hover:opacity-90 transition-opacity"
            >
              Create Your First Project
            </motion.button>
          </Link>
        )}
      </div>
    </div>
  );
}
