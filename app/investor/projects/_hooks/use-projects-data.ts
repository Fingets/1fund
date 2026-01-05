/**
 * Hook for managing projects data
 * In a real app, this would fetch from an API
 */

import { useMemo } from "react";
import projectsData from "@/mock/projects.json";
import type { Project } from "../_types/project.types";

/**
 * Hook to get all projects
 */
export function useProjectsData(): Project[] {
  return useMemo(() => {
    return projectsData as Project[];
  }, []);
}

/**
 * Hook to get a single project by ID
 */
export function useProjectData(projectId: string): Project | undefined {
  const projects = useProjectsData();
  return useMemo(() => {
    return projects.find((p) => p.id === projectId);
  }, [projects, projectId]);
}
