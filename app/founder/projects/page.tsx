import { requireRole } from "@/lib/auth";
import { getProjectsByFounder } from "@/lib/db/projects";
import { FounderProjectsClient } from "./_components/projects-list-client";

export default async function FounderProjectsPage() {
  const { user } = await requireRole("founder");
  const projects = await getProjectsByFounder(user.id);
  return <FounderProjectsClient projects={projects} />;
}
