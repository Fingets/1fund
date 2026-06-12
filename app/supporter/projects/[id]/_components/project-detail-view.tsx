/**
 * Project Detail View
 *
 * Presentational composition of all campaign-detail sections for a resolved
 * project. The data (core fields + the rich content bundle) is fetched by the
 * page via useSupporterCampaign and passed in, so this component stays free of
 * data concerns. Synthetic-only sections (market position, strategic roadmap,
 * video) render only when their data is present — created campaigns, which have
 * no illustrative mock data, simply omit them.
 */

"use client";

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
import { usePledge } from "../_hooks/use-pledge";
import type { SupporterCampaignContent } from "../_hooks/use-supporter-campaign";
import type { Project } from "../../_types/project.types";

export function ProjectDetailView({
  project,
  content,
}: {
  project: Project;
  content: SupporterCampaignContent;
}) {
  // Pledge state and logic (the modal + handlers power the in-app supporter view)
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
          tags={content.tags}
          campaignEnded={campaignEnded}
          isPublic={false}
          onSupportClick={handlePledge}
        />

        <ProjectStatsCards project={project} />

        <ProjectFundingProgress project={project} />

        {content.videoURL && (
          <ProjectVideoSection videoURL={content.videoURL} />
        )}

        <ProjectDescriptionSection
          extendedDescription={content.extendedDescription}
          details={content.details}
        />

        {content.market && <MarketPositionSection market={content.market} />}

        {(content.milestones.length > 0 || content.plans.length > 0) && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {content.milestones.length > 0 && (
              <MilestonesSection milestones={content.milestones} />
            )}
            {content.plans.length > 0 && (
              <StrategicRoadmapSection plans={content.plans} />
            )}
          </div>
        )}

        <ProjectTeamSection team={content.team} />
      </div>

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
