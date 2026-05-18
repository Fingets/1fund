/**
 * Legacy mock-backed lookup retained for the detail page (`[id]/page.tsx`)
 * during the incremental Supabase migration.
 *
 * TODO(Phase 1.3b): migrate `app/investor/projects/[id]/page.tsx` to fetch
 * via `getProjectBySlug` from `lib/db/projects` and delete this file.
 */

import { useMemo } from "react";
import projectsData from "@/mock/projects.json";
import type { Project } from "../_types/project.types";

export function useProjectData(projectId: string): Project | undefined {
  return useMemo(() => {
    const projects = projectsData as Project[];
    return projects.find((p) => p.id === projectId);
  }, [projectId]);
}
