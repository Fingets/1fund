/**
 * Project Detail Page
 *
 * Orchestration-only page component that composes project detail views.
 * All business logic, state management, and UI components are extracted
 * to maintain separation of concerns.
 *
 * Architecture:
 * - Data fetching: _hooks/use-project-data.ts (via shared hook)
 * - UI components: _components/
 * - Type definitions: _types/project.types.ts (shared)
 */

"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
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
} from "./_components";
import { useProjectData } from "../_hooks/use-projects-data";
import { getProgressPercentage } from "../_hooks/use-project-progress";
import { useProjectAnalytics } from "./_hooks/use-project-analytics";

/**
 * Project Detail Page Component
 *
 * Minimal orchestration layer that:
 * 1. Fetches project data via custom hook
 * 2. Calculates progress
 * 3. Composes UI components
 * 4. Handles not found state
 */
export default function ProjectDetailPage() {
  const params = useParams();
  const projectId = params?.id as string;
  const project = useProjectData(projectId);
  const [activeTab, setActiveTab] = useState<ProjectTab>("overview");

  if (!project) {
    return (
      <div className="text-center py-12">
        <h2 className="text-2xl font-bold text-[var(--foreground)] mb-4">
          Project Not Found
        </h2>
        <Link
          href="/founder/projects"
          className="text-[var(--accent)] hover:underline"
        >
          ← Back to Projects
        </Link>
      </div>
    );
  }

  const progress = getProgressPercentage(
    project.fundsRaised,
    project.fundingGoal,
  );

  const { investorCount, daysLeft } = useProjectAnalytics(
    project.id,
    project.campaignEndDate,
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <ProjectDetailHeader project={project} />

      {/* Stats Cards */}
      <ProjectStatsCards project={project} progress={progress} />

      {/* Funding Progress */}
      <ProjectFundingProgress project={project} progress={progress} />

      {/* Tabs */}
      <ProjectTabs activeTab={activeTab} onTabChange={setActiveTab} />

      {/* Tab Content */}
      <div className="mt-6">
        {activeTab === "overview" && (
          <ProjectOverviewTab
            project={project}
            investorCount={investorCount}
            daysLeft={daysLeft}
          />
        )}

        {activeTab === "analytics" && <ProjectAnalyticsTab project={project} />}

        {activeTab === "investors" && <ProjectInvestorsTab project={project} />}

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
