/**
 * Project Detail Page
 *
 * Orchestration-only page component: resolves the project from the route and
 * renders the shared detail view. The same `ProjectDetailView` is reused by the
 * public, shareable `/campaigns/[id]` page (in "public" mode).
 *
 * Architecture:
 * - Data fetching: ../_hooks/use-projects-data.ts
 * - Detail composition + pledge logic: _components/project-detail-view.tsx
 * - Type definitions: ../_types/project.types.ts (shared)
 */

"use client";

import { useParams } from "next/navigation";
import { ProjectNotFound, ProjectDetailView } from "./_components";
import { useProjectData } from "../_hooks/use-projects-data";

export default function ProjectDetail() {
  const params = useParams();
  const projectId = params?.id as string;

  const project = useProjectData(projectId);

  if (!project) {
    return <ProjectNotFound />;
  }

  return <ProjectDetailView project={project} />;
}
