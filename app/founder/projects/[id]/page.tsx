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
import { useTranslations } from "next-intl";
import {
  ProjectDetailHeader,
  ModerationStatusBanner,
  TelegramChannelBanner,
  ProjectStatsCards,
  ProjectFundingProgress,
  ProjectTeam,
  ProjectMilestones,
  ProjectTabs,
  ProjectOverviewTab,
  ProjectRewardsTab,
  ProjectAnalyticsTab,
  ProjectSupportersTab,
  PostUpdateModal,
  PayoutStatusTracker,
  PerformanceScoreCard,
  type ProjectTab,
} from "./_components";
import LoadingState from "@/components/ui/loading-state";
import { PAYMENTS_ENABLED } from "@/constants/features";
import { useFounderProject } from "./_hooks/use-founder-project";
import { getProgressPercentage } from "../_hooks/use-project-progress";
import { useProjectUpdates } from "./_hooks/use-project-updates";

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
  const t = useTranslations("founderProjectDetail.notFound");
  const params = useParams();
  const projectId = params?.id as string;
  const {
    project,
    loading: projectLoading,
    refetch,
  } = useFounderProject(projectId);
  const [activeTab, setActiveTab] = useState<ProjectTab>("overview");
  const [showPostUpdateModal, setShowPostUpdateModal] = useState(false);
  const {
    updates,
    loading,
    error: updatesError,
    posting,
    postUpdate,
  } = useProjectUpdates(projectId);

  if (projectLoading) {
    return <LoadingState />;
  }

  if (!project) {
    return (
      <div className="text-center py-12">
        <h2 className="text-2xl font-bold text-foreground mb-4">
          {t("title")}
        </h2>
        <Link href="/founder/projects" className="text-accent hover:underline">
          {t("backToProjects")}
        </Link>
      </div>
    );
  }

  const progress = getProgressPercentage(
    project.fundsRaised,
    project.fundingGoal,
  );

  return (
    <div className="space-y-6">
      {/* Moderation status (draft/submitted/cancelled only — nothing renders
          for active/successful/ended) */}
      <ModerationStatusBanner project={project} onResubmitted={refetch} />

      {/* Private Telegram channel — appears once an admin provisions one at
          approval; renders nothing before that */}
      <TelegramChannelBanner inviteLink={project.telegramLink} />

      {/* Header */}
      <ProjectDetailHeader
        project={project}
        onPostUpdate={() => setShowPostUpdateModal(true)}
      />

      {/* Stats Cards */}
      <ProjectStatsCards project={project} />

      {/* Funding Progress */}
      <ProjectFundingProgress project={project} progress={progress} />

      {/* Payout Status (ended campaigns only) — payouts do not exist under
          the no-payment launch, so the tracker is flag-gated */}
      {PAYMENTS_ENABLED && <PayoutStatusTracker project={project} />}

      {/* Performance Score (ended campaigns only) */}
      <PerformanceScoreCard project={project} updatesCount={updates.length} />

      {/* Tabs */}
      <ProjectTabs activeTab={activeTab} onTabChange={setActiveTab} />

      {/* Tab Content */}
      <div className="mt-6">
        {activeTab === "overview" && (
          <ProjectOverviewTab
            project={project}
            updates={updates}
            updatesLoading={loading}
            updatesError={updatesError}
          />
        )}

        {activeTab === "rewards" && <ProjectRewardsTab project={project} />}

        {activeTab === "analytics" && <ProjectAnalyticsTab project={project} />}

        {activeTab === "supporters" && (
          <ProjectSupportersTab project={project} />
        )}

        {activeTab === "team" && project.team && (
          <ProjectTeam team={project.team} />
        )}

        {activeTab === "milestones" && project.milestones && (
          <ProjectMilestones milestones={project.milestones} />
        )}
      </div>

      {/* Post Update Modal (close attempts are ignored while a post is in flight) */}
      <PostUpdateModal
        open={showPostUpdateModal}
        onOpenChange={(open) => {
          if (!open && posting) return;
          setShowPostUpdateModal(open);
        }}
        projectName={project.name}
        posting={posting}
        onPost={postUpdate}
      />
    </div>
  );
}
