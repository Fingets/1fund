/**
 * Investor project detail. Server component — fetches the (live/funded)
 * project with team + milestones via a Supabase query scoped by RLS, then
 * hands off to a client wrapper for the invest-modal interaction.
 *
 * The investor layout already enforces the investor role; this page only
 * needs the data. Returns notFound() for drafts / unknown ids (RLS hides
 * anything not live/funded).
 */

import { notFound } from "next/navigation";
import { getInvestorProjectDetail } from "@/lib/db/projects";
import { InvestorProjectDetailClient } from "./_components/project-detail-client";

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const project = await getInvestorProjectDetail(id);
  if (!project) notFound();

  return <InvestorProjectDetailClient project={project} />;
}
