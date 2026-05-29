"use client";

import {
  ProjectHeader,
  ProjectStatsCards,
  ProjectFundingProgress,
  ProjectDescriptionSection,
  InvestmentModal,
  MilestonesSection,
  ProjectVideoSection,
  ProjectTeamSection,
} from "./index";
import { useInvestment } from "../_hooks/use-investment";
import type { InvestorProjectDetail } from "@/lib/db/projects";

export function InvestorProjectDetailClient({
  project,
}: {
  project: InvestorProjectDetail;
}) {
  const {
    investmentAmount,
    setInvestmentAmount,
    showInvestmentModal,
    setShowInvestmentModal,
    investmentStatus,
    handleInvest,
    handleConfirmInvestment,
    handleBackToAmountInput,
  } = useInvestment(project);

  return (
    <>
      <div className="space-y-6">
        <ProjectHeader
          project={project}
          tags={project.tags}
          onInvestClick={handleInvest}
        />

        <ProjectStatsCards project={project} />

        <ProjectFundingProgress project={project} />

        {project.videoURL && (
          <ProjectVideoSection videoURL={project.videoURL} />
        )}

        <ProjectDescriptionSection
          fullDescription={project.fullDescription ?? project.description}
          problem={project.problem}
          solution={project.solution}
        />

        {project.milestones.length > 0 && (
          <MilestonesSection milestones={project.milestones} />
        )}

        <ProjectTeamSection team={project.team} />
      </div>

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
