/**
 * Project Detail Page
 *
 * Orchestration-only page component: resolves the campaign from the route via
 * the hybrid Supabase resolver (seeded campaigns keep their rich mock content;
 * any other campaign — e.g. one just created — renders its real DB data) and
 * renders the shared detail view.
 *
 * Architecture:
 * - Data fetching: _hooks/use-supporter-campaign.ts
 * - Detail composition + pledge logic: _components/project-detail-view.tsx
 * - Type definitions: ../_types/project.types.ts (shared)
 */

"use client";

import { useParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { ProjectNotFound, ProjectDetailView } from "./_components";
import { useSupporterCampaign } from "./_hooks/use-supporter-campaign";

export default function ProjectDetail() {
  const tLoader = useTranslations("shared.loader");
  const params = useParams();
  const projectId = params?.id as string;

  const { project, loading, ...content } = useSupporterCampaign(projectId);

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center text-sm text-muted">
        {tLoader("loading")}…
      </div>
    );
  }

  if (!project) {
    return <ProjectNotFound />;
  }

  return <ProjectDetailView project={project} content={content} />;
}
