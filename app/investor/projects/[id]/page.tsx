/**
 * Project Detail Page
 *
 * Orchestration-only page component that composes project detail views.
 * All business logic, state management, and UI components are extracted
 * to maintain separation of concerns.
 *
 * Architecture:
 * - Data fetching: _hooks/use-project-details.ts (via shared hook)
 * - Investment logic: _hooks/use-investment.ts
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
  InvestmentModal,
  MarketPositionSection,
  MilestonesSection,
  StrategicRoadmapSection,
  LeadershipTeamSection,
  ProjectVideoSection,
  ProjectTeamSection,
} from "./_components";
import { useProjectData } from "../_hooks/use-projects-data";
import { useProjectDetails } from "./_hooks/use-project-details";
import { useInvestment } from "./_hooks/use-investment";
import { useProjectGrowthData } from "./_hooks/use-project-growth-data";

/**
 * Project Detail Page Component
 *
 * Minimal orchestration layer that:
 * 1. Fetches project data via custom hook
 * 2. Gets project details via custom hook
 * 3. Manages investment state via custom hook
 * 4. Composes UI components
 */
export default function ProjectDetail() {
  const params = useParams();
  const projectId = params?.id as string;

  // Data layer
  const project = useProjectData(projectId);

  // Early return if project not found
  if (!project) {
    return <ProjectNotFound />;
  }

  // Project details (extended description, tags, etc.)
  const { extendedDescription, tags, details } = useProjectDetails(project);

  // Growth data (milestones, team, risks, plans, market)
  const growthData = useProjectGrowthData(projectId);

  // Investment state and logic
  const {
    investmentAmount,
    setInvestmentAmount,
    showInvestmentModal,
    setShowInvestmentModal,
    investmentStatus,
    handleInvest,
    handleConfirmInvestment,
    handleBackToAmountInput,
    isInvestDisabled,
  } = useInvestment(project);

  return (
    <>
      <div className="space-y-6">
        {/* Project Header */}
        <ProjectHeader
          project={project}
          tags={tags}
          onInvestClick={handleInvest}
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

      {/* Investment Modal */}
      <InvestmentModal
        open={showInvestmentModal}
        onOpenChange={setShowInvestmentModal}
        project={project}
        investmentAmount={investmentAmount}
        onInvestmentAmountChange={setInvestmentAmount}
        investmentStatus={investmentStatus}
        onConfirmInvestment={handleConfirmInvestment}
        onBackToAmountInput={handleBackToAmountInput}
      />
    </>
  );
}
