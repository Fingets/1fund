/**
 * Project Card Component
 * Displays a single project in the projects grid
 */

"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { Icon } from "@/utils/icon-mapping";
import { formatCurrency } from "@/utils/format";
import { getProgressPercentage } from "../_hooks/use-project-progress";
import type { Project } from "../_types/project.types";

interface ProjectCardProps {
  project: Project;
  index: number;
}

export function ProjectCard({ project, index }: ProjectCardProps) {
  const progress = getProgressPercentage(
    project.fundsRaised,
    project.fundingGoal,
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: index * 0.1 }}
      className="group rounded-3xl border border-[var(--border)] bg-[var(--surface)] overflow-hidden shadow-sm hover:border-[var(--accent)] transition-all"
    >
      {/* Project Header */}
      <div className="p-6 space-y-4">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <h3 className="text-xl font-bold text-[var(--foreground)] mb-1 group-hover:text-[var(--accent)] transition-colors">
              {project.name}
            </h3>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="px-2 py-1 text-xs font-medium rounded-lg bg-[var(--background)] text-[var(--foreground)]">
                {project.industry}
              </span>
              <span className="px-2 py-1 text-xs font-medium rounded-lg bg-[var(--background)] text-[var(--muted)]">
                {project.stage}
              </span>
              <span
                className={`px-2 py-1 text-xs font-medium rounded-lg border ${
                  project.status === "Active"
                    ? "border-[var(--accent)] bg-[var(--accent)]/10 text-[var(--accent)]"
                    : "border-[var(--border)] bg-[var(--background)] text-[var(--foreground)]"
                }`}
              >
                {project.status}
              </span>
            </div>
          </div>
        </div>

        <p className="text-sm text-[var(--muted)] line-clamp-2">
          {project.description}
        </p>

        {/* Funding Progress */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-[var(--muted)]">Funding Progress</span>
            <span className="font-semibold text-[var(--foreground)]">
              {progress}%
            </span>
          </div>
          <div className="h-2 bg-[var(--border)] rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.8, delay: index * 0.1 }}
              className="h-full bg-[var(--accent)]"
            />
          </div>
          <div className="flex items-center justify-between text-xs text-[var(--muted)]">
            <span>{formatCurrency(project.fundsRaised)} raised</span>
            <span>Goal: {formatCurrency(project.fundingGoal)}</span>
          </div>
        </div>

        {/* Equity Info */}
        <div className="grid grid-cols-2 gap-3 pt-3 border-t border-[var(--border)]">
          <div>
            <div className="text-xs text-[var(--muted)] mb-1">Equity Sold</div>
            <div className="text-lg font-bold text-[var(--foreground)]">
              {project.equitySold}%
            </div>
          </div>
          <div>
            <div className="text-xs text-[var(--muted)] mb-1">Remaining</div>
            <div className="text-lg font-bold text-[var(--foreground)]">
              {project.equityRemaining}%
            </div>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="px-6 pb-6 flex items-center gap-3">
        <Link
          href={`/founder/projects/${project.id}`}
          className="flex-1 px-4 py-2.5 rounded-xl bg-[var(--accent)] text-[var(--accent-contrast)] font-medium text-center hover:opacity-90 transition-opacity"
        >
          View Details
        </Link>
        <Link
          href={`/founder/projects/${project.id}/edit`}
          className="px-4 py-2.5 rounded-xl border border-[var(--border)] hover:bg-[var(--background)] transition-colors"
        >
          <Icon name="edit" size={18} />
        </Link>
      </div>
    </motion.div>
  );
}
