/**
 * Project Header Component
 * Project name and tags
 */

"use client";

import { motion } from "framer-motion";
import type { Project } from "../../_types/project.types";

interface ProjectHeaderProps {
  project: Project;
  tags: string[];
  onInvestClick: () => void;
}

export function ProjectHeader({
  project,
  tags,
  onInvestClick,
}: ProjectHeaderProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="space-y-4"
    >
      {/* Project Name and Invest Now Button */}
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-3xl md:text-4xl font-bold text-[var(--foreground)] underline decoration-2 underline-offset-4">
          {project.name}
        </h1>
        <button
          onClick={onInvestClick}
          className="border border-[var(--foreground)] bg-[var(--foreground)] text-[var(--background)] px-6 py-3 text-sm font-normal hover:opacity-90 transition-opacity rounded-lg whitespace-nowrap"
        >
          Invest Now
        </button>
      </div>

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
  );
}
