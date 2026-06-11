/**
 * Project Detail View
 *
 * Composes all campaign-detail sections for a resolved project. Used in two
 * modes so there is a single source of truth for the detail layout:
 * - "authed" (default): the in-app supporter view — the Support button opens the
 *   live pledge modal.
 * - "public": the shareable /campaigns/[id] view — no pledge modal, and the
 *   Support button routes a logged-out visitor to register (the creator-message
 *   link is hidden by ProjectHeader's `isPublic`).
 */

"use client";

import { useRouter } from "next/navigation";
import { ProjectHeader } from "./project-header";
import { ProjectStatsCards } from "./project-stats-cards";
import { ProjectFundingProgress } from "./project-funding-progress";
import { ProjectDescriptionSection } from "./project-description-section";
import { PledgeModal } from "./pledge-modal";
import { MarketPositionSection } from "./market-position-section";
import { MilestonesSection } from "./milestones-section";
import { StrategicRoadmapSection } from "./strategic-roadmap-section";
import { ProjectVideoSection } from "./project-video-section";
import { ProjectTeamSection } from "./project-team-section";
import { CampaignImage } from "@/components/ui/campaign-image";
import { useProjectDetails } from "../_hooks/use-project-details";
import { useProjectGrowthData } from "../_hooks/use-project-growth-data";
import { usePledge } from "../_hooks/use-pledge";
import type { Project } from "../../_types/project.types";

export function ProjectDetailView({
  project,
  variant = "authed",
}: {
  project: Project;
  variant?: "authed" | "public";
}) {
  const router = useRouter();
  const isPublic = variant === "public";

  // Project details (extended description, tags, etc.)
  const { extendedDescription, tags, details } = useProjectDetails(project);

  // Growth data (milestones, team, risks, plans, market)
  const growthData = useProjectGrowthData(project.id);

  // Pledge state and logic (campaignEnded is reused in both modes; the modal +
  // pledge handlers are only wired up in the authed view)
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
        {/* Campaign hero image (branded placeholder until a real photo exists) */}
        <CampaignImage
          name={project.name}
          imageUrl={project.thumbnailURL}
          seed={project.id}
          className="h-44 w-full rounded-2xl md:h-60"
        />

        <ProjectHeader
          project={project}
          tags={tags}
          campaignEnded={campaignEnded}
          isPublic={isPublic}
          onSupportClick={
            isPublic ? () => router.push("/register") : handlePledge
          }
        />

        <ProjectStatsCards project={project} />

        <ProjectFundingProgress project={project} />

        <ProjectVideoSection videoURL={growthData.videoURL} />

        <ProjectDescriptionSection
          extendedDescription={extendedDescription}
          details={details}
        />

        <MarketPositionSection market={growthData.market} />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <MilestonesSection milestones={growthData.milestones} />
          <StrategicRoadmapSection plans={growthData.plans} />
        </div>

        <ProjectTeamSection team={growthData.team} />
      </div>

      {!isPublic && (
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
      )}
    </>
  );
}
