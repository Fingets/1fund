/**
 * Project Description Component
 * Displays project description
 */

"use client";

import { motion } from "framer-motion";
import type { Project } from "../../_types/project.types";

interface ProjectDescriptionProps {
  project: Project;
  delay?: number;
}

export function ProjectDescription({
  project,
  delay = 0.5,
}: ProjectDescriptionProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
      className="rounded-2xl border border-border bg-[var(--surface)] p-6 shadow-sm"
    >
      <h3 className="text-lg font-bold text-foreground mb-4">Description</h3>
      <p className="text-sm text-muted leading-relaxed whitespace-pre-wrap">
        {project.fullDescription || project.description}
      </p>
    </motion.div>
  );
}
