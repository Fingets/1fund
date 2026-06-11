/**
 * Project Filter Component
 * Allows filtering supporters by project
 */

"use client";

import { motion } from "framer-motion";
import { useTranslations } from "next-intl";

interface ProjectFilterProps {
  selectedProject: string;
  projects: string[];
  onProjectChange: (project: string) => void;
  delay?: number;
}

export function ProjectFilter({
  selectedProject,
  projects,
  onProjectChange,
  delay = 0,
}: ProjectFilterProps) {
  const t = useTranslations("founderDashboard.supporters.filter");

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
      className="rounded-2xl border border-border bg-[var(--surface)] p-4 shadow-sm"
    >
      <div className="flex items-center gap-4">
        <label className="text-sm font-medium text-foreground">
          {t("label")}
        </label>
        <select
          value={selectedProject}
          onChange={(e) => onProjectChange(e.target.value)}
          className="flex-1 max-w-xs rounded-lg border border-border bg-background px-4 py-2 text-sm outline-none focus:border-[var(--foreground)] transition-colors"
        >
          <option value="all">{t("allProjects")}</option>
          {projects.map((project) => (
            <option key={project} value={project}>
              {project}
            </option>
          ))}
        </select>
      </div>
    </motion.div>
  );
}
