"use client";

import { useState } from "react";
import {
  ProjectDetailHeader,
  ProjectStatsCards,
  ProjectFundingProgress,
  ProjectTeam,
  ProjectMilestones,
  ProjectTabs,
  ProjectOverviewTab,
  ProjectAnalyticsTab,
  ProjectInvestorsTab,
  type ProjectTab,
} from "./index";
import { getProgressPercentage } from "../../_hooks/use-project-progress";
import type {
  FounderProjectDetail,
  ProjectInvestor,
} from "@/lib/db/projects";

export function FounderProjectDetailClient({
  project,
  investors,
}: {
  project: FounderProjectDetail;
  investors: ProjectInvestor[];
}) {
  const [activeTab, setActiveTab] = useState<ProjectTab>("overview");

  const progress = getProgressPercentage(
    project.fundsRaised,
    project.fundingGoal,
  );

  return (
    <div className="space-y-6">
      <ProjectDetailHeader project={project} />
      <ProjectStatsCards project={project} />
      <ProjectFundingProgress project={project} progress={progress} />
      <ProjectTabs activeTab={activeTab} onTabChange={setActiveTab} />

      <div className="mt-6">
        {activeTab === "overview" && <ProjectOverviewTab project={project} />}
        {activeTab === "analytics" && (
          <ProjectAnalyticsTab project={project} investors={investors} />
        )}
        {activeTab === "investors" && (
          <ProjectInvestorsTab project={project} investors={investors} />
        )}
        {activeTab === "team" && project.team && (
          <ProjectTeam team={project.team} />
        )}
        {activeTab === "milestones" && project.milestones && (
          <ProjectMilestones milestones={project.milestones} />
        )}
      </div>
    </div>
  );
}
