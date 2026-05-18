import { getLiveProjects } from "@/lib/db/projects";
import { BrowseProjectsClient } from "./_components/browse-projects-client";

export default async function BrowseProjectsPage() {
  const projects = await getLiveProjects();
  return <BrowseProjectsClient projects={projects} />;
}
