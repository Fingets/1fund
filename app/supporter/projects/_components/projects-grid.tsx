/**
 * Projects Grid Component
 * Grid of project cards
 */

"use client";

import { useTranslations } from "next-intl";
import DataEmpty from "@/components/ui/data-empty";
import { ProjectCard } from "./project-card";
import type { Project } from "../_types/project.types";

interface ProjectsGridProps {
  projects: Project[];
}

export function ProjectsGrid({ projects }: ProjectsGridProps) {
  const t = useTranslations("supporterProjects.grid");

  if (projects.length === 0) {
    return (
      <DataEmpty
        title={t("emptyTitle")}
        description={t("emptyDescription")}
        icon="empty"
      />
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
      {projects.map((project, index) => (
        <ProjectCard key={project.id} project={project} index={index} />
      ))}
    </div>
  );
}
