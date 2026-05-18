"use client";

import { ProjectCard } from "./project-card";
import type { ProjectListItem } from "@/lib/db/projects";

interface ProjectsGridProps {
  projects: ProjectListItem[];
}

export function ProjectsGrid({ projects }: ProjectsGridProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {projects.map((project, index) => (
        <ProjectCard key={project.id} project={project} index={index} />
      ))}
    </div>
  );
}
