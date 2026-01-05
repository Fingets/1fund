/**
 * Projects Grid Component
 * Displays a grid of project cards
 */

"use client";

import { ProjectCard } from "./project-card";
import type { Project } from "../_types/project.types";

interface ProjectsGridProps {
  projects: Project[];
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
