/**
 * Project Card Component
 * Individual project card for the projects grid
 */

"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { formatCurrency } from "@/utils/format";
import { formatPercentage } from "@/utils/format";
import { AllOrNothingBadge } from "@/components/ui/all-or-nothing-badge";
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
        {/* Funding Type */}
        <div className="flex items-center gap-1.5">
          <span className="w-1 h-1 bg-[var(--foreground)] rounded-full"></span>
          <span className="text-xs text-[var(--muted)] capitalize">
            {project.fundingType.replace("-", " ")}
          </span>
        </div>

        {/* Project Name */}
        <Link href={`/supporter/projects/${project.id}`}>
          <h3 className="text-base font-bold text-[var(--foreground)] underline decoration-1 underline-offset-2 group-hover:text-[var(--accent)] transition-colors line-clamp-1">
            {project.name}
          </h3>
        </Link>

        {/* Description */}
        <p className="text-xs text-[var(--foreground)] leading-relaxed line-clamp-2 overflow-hidden">
          {project.shortDescription}
        </p>

        {/* Tags */}
        {project.tags && project.tags.length > 0 && (
          <div className="flex items-center gap-1.5 flex-wrap">
            {project.tags.slice(0, 2).map((tag, index) => (
              <span
                key={index}
                className="px-2 py-0.5 text-xs font-medium rounded bg-[var(--background)] text-[var(--muted)]"
              >
                {tag}
              </span>
            ))}
            {project.tags.length > 2 && (
              <span className="px-2 py-0.5 text-xs font-medium rounded bg-[var(--background)] text-[var(--muted)]">
                +{project.tags.length - 2}
              </span>
            )}
          </div>
        )}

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

        {/* Campaign Info */}
        <div className="grid grid-cols-2 gap-3 pt-2 border-t border-[var(--border)]">
          <div>
            <div className="text-xs text-[var(--muted)] mb-0.5">
              Supporters
            </div>
            <div className="text-sm font-bold text-[var(--foreground)]">
              {project.backersCount || 0}
            </div>
          </div>
          <div>
            <div className="text-xs text-[var(--muted)] mb-0.5">
              Days Left
            </div>
            <div className="text-sm font-bold text-[var(--foreground)]">
              {project.campaignEndDate
                ? Math.max(
                    0,
                    Math.ceil(
                      (new Date(project.campaignEndDate).getTime() -
                        new Date().getTime()) /
                        (1000 * 60 * 60 * 24)
                    )
                  )
                : 0}
            </div>
          </div>
        </div>

        {/* Reward Preview */}
        {project.rewardPreview && (
          <p className="text-xs font-medium text-emerald-700">
            {project.rewardPreview}
          </p>
        )}

        <AllOrNothingBadge />

        {/* CTA Button - Compact */}
        <Link
          href={`/supporter/projects/${project.id}`}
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
