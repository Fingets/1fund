/**
 * Hook for getting project growth data
 * Maps project IDs to startup growth data
 */

import { useMemo } from "react";
import projectsData from "@/mock/projects.json";
import {
  STARTUP_GROWTH_DATA,
  PROJECT_ID_TO_SLUG_MAP,
} from "../_constants/project-growth-data";
import type { StartupGrowthData } from "../_types/project-growth.types";

/**
 * Gets startup growth data for a project ID
 */
export function getProjectGrowthData(projectId: string): StartupGrowthData {
  const defaultData = STARTUP_GROWTH_DATA["ecotech-solutions"];

  // Find project to get its name/ID
  const projects = projectsData as { id: string; name: string }[];
  const project = projects.find(
    (p) =>
      p.id === projectId ||
      p.name.toLowerCase().replace(/\s+/g, "-") === projectId,
  );

  if (!project) return defaultData;

  // Try to match by project name (converted to slug), numeric ID, or direct slug
  const projectSlug = project.name.toLowerCase().replace(/\s+/g, "-");
  const slugFromId = PROJECT_ID_TO_SLUG_MAP[project.id] || projectSlug;
  const matched =
    STARTUP_GROWTH_DATA[slugFromId] ||
    STARTUP_GROWTH_DATA[projectSlug] ||
    STARTUP_GROWTH_DATA[project.id] ||
    defaultData;

  return matched;
}

/**
 * Hook to get project growth data
 */
export function useProjectGrowthData(projectId: string): StartupGrowthData {
  return useMemo(() => getProjectGrowthData(projectId), [projectId]);
}
