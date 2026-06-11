/**
 * Project Detail Page
 *
 * Orchestration-only page component that composes project detail views.
 * All business logic, state management, and UI components are extracted
 * to maintain separation of concerns.
 *
 * Architecture:
 * - Data fetching: _hooks/use-project-details.ts (via shared hook)
 * - Pledge logic: _hooks/use-pledge.ts
 * - UI components: _components/
 * - Type definitions: ../_types/project.types.ts (shared)
 * - Shared utilities: utils/format.ts (global)
 */

"use client";

import { useParams } from "next/navigation";
import {
  ProjectNotFound,
  ProjectHeader,
  ProjectStatsCards,
  ProjectFundingProgress,
  ProjectDescriptionSection,
  PledgeModal,
  MarketPositionSection,
  MilestonesSection,
  StrategicRoadmapSection,
  ProjectVideoSection,
  ProjectTeamSection,
} from "./_components";
import { useProjectData } from "../_hooks/use-projects-data";
import { useProjectDetails } from "./_hooks/use-project-details";
import { usePledge } from "./_hooks/use-pledge";
import { useProjectGrowthData } from "./_hooks/use-project-growth-data";
import type { Project } from "../_types/project.types";

/**
 * Project Detail Page Component
 *
 * Minimal orchestration layer that resolves the project from the route and
 * renders the detail view (hooks live below the not-found guard so they run
 * unconditionally — react-hooks/rules-of-hooks).
 */
export default function ProjectDetail() {
  const params = useParams();
  const projectId = params?.id as string;

  // Data layer
  const project = useProjectData(projectId);

  if (!project) {
    return <ProjectNotFound />;
  }

  return <ProjectDetailView project={project} />;
}

/**
 * Project detail view — composes all detail sections for a resolved project:
 * 1. Gets project details via custom hook
 * 2. Manages pledge state via custom hook
 * 3. Composes UI components
 */
function ProjectDetailView({ project }: { project: Project }) {
  // Project details (extended description, tags, etc.)
  const { extendedDescription, tags, details } = useProjectDetails(project);

  // Growth data (milestones, team, risks, plans, market)
  const growthData = useProjectGrowthData(project.id);

  // Pledge state and logic
  const {
    pledgeAmount,
    setPledgeAmount,
    showPledgeModal,
    pledgeStatus,
    campaignEnded,
    handlePledge,
    handleModalOpenChange,
    handleConfirmPledge,
    handleBackToAmountInput,
  } = usePledge(project);

  return (
    <>
      <div className="space-y-6">
        {/* Project Header */}
        <ProjectHeader
          project={project}
          tags={tags}
          campaignEnded={campaignEnded}
          onSupportClick={handlePledge}
        />

        {/* Project Stats */}
        <ProjectStatsCards project={project} />

        {/* Funding Progress */}
        <ProjectFundingProgress project={project} />

        {/* Project Introduction Video */}
        <ProjectVideoSection videoURL={growthData.videoURL} />

        {/* Project Description & Details */}
        <ProjectDescriptionSection
          extendedDescription={extendedDescription}
          details={details}
        />

        {/* Market Position */}
        <MarketPositionSection market={growthData.market} />

        {/* Compact Grid: Milestones, Roadmap */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <MilestonesSection milestones={growthData.milestones} />
          <StrategicRoadmapSection plans={growthData.plans} />
        </div>

        {/* Team Section */}
        <ProjectTeamSection team={growthData.team} />
      </div>

      {/* Pledge Modal */}
      <PledgeModal
        open={showPledgeModal}
        onOpenChange={handleModalOpenChange}
        project={project}
        pledgeAmount={pledgeAmount}
        onPledgeAmountChange={setPledgeAmount}
        pledgeStatus={pledgeStatus}
        onConfirmPledge={handleConfirmPledge}
        onBackToAmountInput={handleBackToAmountInput}
      />
    </>
  );
}
