/**
 * Project Card Component
 * Individual project card for the projects grid
 */

"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { formatCurrency } from "@/utils/format";
import { formatPercentage } from "@/utils/format";
import type { Project } from "../_types/project.types";

interface ProjectCardProps {
  project: Project;
  index: number;
}

export function ProjectCard({ project, index }: ProjectCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: index * 0.05 }}
      className="group rounded-xl border border-[var(--border)] bg-[var(--surface)] overflow-hidden shadow-sm hover:border-[var(--accent)] transition-colors"
    >
      {/* Project Content - Compact */}
      <div className="p-4 space-y-3">
        {/* Category & Stage */}
        <div className="flex items-center gap-1.5">
          <span className="w-1 h-1 bg-[var(--foreground)] rounded-full"></span>
          <span className="text-xs text-[var(--muted)]">
            {project.category} • {project.stage}
          </span>
        </div>

        {/* Project Name */}
        <Link href={`/investor/projects/${project.id}`}>
          <h3 className="text-base font-bold text-[var(--foreground)] underline decoration-1 underline-offset-2 group-hover:text-[var(--accent)] transition-colors line-clamp-1">
            {project.name}
          </h3>
        </Link>

        {/* Description */}
        <p className="text-xs text-[var(--foreground)] leading-relaxed line-clamp-2 overflow-hidden">
          {project.shortDescription}
        </p>

        {/* Funding Progress */}
        <div className="space-y-1.5">
          <div className="flex justify-between text-xs">
            <span className="text-[var(--muted)]">Progress</span>
            <span className="font-semibold text-[var(--foreground)]">
              {formatPercentage(project.progress)}
            </span>
          </div>
          <div className="h-1.5 bg-[var(--border)] rounded-full overflow-hidden">
            <div
              className="h-full bg-[var(--accent)] transition-all"
              style={{ width: `${project.progress}%` }}
            />
          </div>
        </div>

        {/* Equity & Funding Info */}
        <div className="grid grid-cols-2 gap-3 pt-2 border-t border-[var(--border)]">
          <div>
            <div className="text-xs text-[var(--muted)] mb-0.5">Equity</div>
            <div className="text-sm font-bold text-[var(--foreground)]">
              {formatPercentage(project.equityForSale)}
            </div>
          </div>
          <div>
            <div className="text-xs text-[var(--muted)] mb-0.5">Goal</div>
            <div className="text-sm font-bold text-[var(--foreground)]">
              {formatCurrency(project.fundingGoal)}
            </div>
          </div>
        </div>

        {/* CTA Button - Compact */}
        <Link
          href={`/investor/projects/${project.id}`}
          className="block w-full"
        >
          <button className="w-full border border-[var(--foreground)] bg-transparent text-[var(--foreground)] px-4 py-2 text-xs font-normal hover:opacity-90 transition-opacity">
            View Project
          </button>
        </Link>
      </div>
    </motion.div>
  );
}
