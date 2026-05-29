/**
 * Founder project detail. Server component — fetches the project (with team,
 * milestones, media, and investor cap table) via a Supabase query scoped by
 * RLS to the founder's own projects, then hands off to a client wrapper that
 * holds the tab state and chart rendering.
 */

import { notFound } from "next/navigation";
import { requireRole } from "@/lib/auth";
import { getFounderProjectDetail } from "@/lib/db/projects";
import { FounderProjectDetailClient } from "./_components/project-detail-client";

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { user } = await requireRole("founder");
  const { id } = await params;

  const detail = await getFounderProjectDetail(id, user.id);
  if (!detail) notFound();

  return (
    <FounderProjectDetailClient
      project={detail.project}
      investors={detail.investors}
    />
  );
}
