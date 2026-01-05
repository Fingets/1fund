/**
 * Project Actions Component
 * Action buttons for project detail page
 * Currently empty - actions moved to tabs
 */

"use client";

import type { Project } from "../../_types/project.types";

interface ProjectActionsProps {
  project: Project;
  delay?: number;
}

export function ProjectActions({ project, delay = 0.8 }: ProjectActionsProps) {
  // Component kept for potential future actions
  // All actions are now in tabs (investors, analytics, etc.)
  return null;
}
