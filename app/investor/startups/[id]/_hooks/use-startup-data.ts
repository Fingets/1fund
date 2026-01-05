/**
 * Hook for managing startup detail data
 * Handles project lookup and growth data retrieval
 */

import { useMemo } from "react";
import projectsData from "@/mock/projects.json";
import portfolioData from "@/mock/investorPortfolio.json";
import {
  STARTUP_GROWTH_DATA,
  PROJECT_ID_TO_SLUG_MAP,
} from "../_constants/startup-growth-data";
import type { StartupGrowthData } from "../_types/startup.types";

/**
 * Gets startup growth data for a project ID
 */
function getStartupGrowthData(projectId: string): StartupGrowthData {
  const defaultData = STARTUP_GROWTH_DATA["ecotech-solutions"];

  // Find project to get its name/ID
  const projects = projectsData as any[];
  const project = projects.find(
    (p: any) =>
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
 * Hook to get project and portfolio data
 */
export function useStartupData(projectId: string) {
  return useMemo(() => {
    const projects = projectsData as any[];

    // Map numeric IDs to project names for matching
    const projectIdToNameMap: Record<string, string> = {
      "1": "EcoTech Solutions",
      "2": "HealthAI Diagnostics",
      "3": "FoodWaste Zero",
      "4": "QuantumSecure",
      "5": "EduLearn VR",
      "6": "GreenMobility",
    };

    // Find project by matching ID or name
    const project = projects.find(
      (p) =>
        p.id === projectId ||
        p.name.toLowerCase().replace(/\s+/g, "-") === projectId ||
        (projectIdToNameMap[projectId] &&
          p.name === projectIdToNameMap[projectId]),
    );

    const portfolio = portfolioData.portfolio as any[];
    const portfolioItem = portfolio.find(
      (item) => item.id === project?.id || item.projectName === project?.name,
    );

    const growthData = getStartupGrowthData(projectId);

    return {
      project: project || null,
      portfolioItem: portfolioItem || null,
      growthData,
    };
  }, [projectId]);
}
