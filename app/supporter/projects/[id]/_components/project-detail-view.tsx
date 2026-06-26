/**
 * Project Detail View
 *
 * Presentational composition of all campaign-detail sections for a resolved
 * project (reward-based layout). Data is fetched by the page via
 * useSupporterCampaign and passed in, so this component stays free of data
 * concerns. Sections self-hide when their data is absent.
 *
 * Order (per the reward-based spec): media → title/tags → support+badges →
 * stats → progress → REWARD TIERS → about → problem/solution → traction →
 * team → updates → risks.
 */

"use client";

import { ProjectHeroMedia } from "./project-hero-media";
import { ProjectHeader } from "./project-header";
import { ProjectStatsCards } from "./project-stats-cards";
import { ProjectFundingProgress } from "./project-funding-progress";
import { RewardTiersSection } from "./reward-tiers-section";
import { ProjectDescriptionSection } from "./project-description-section";
import { MilestonesSection } from "./milestones-section";
import { ProjectTeamSection } from "./project-team-section";
import { UpdatesSection } from "./updates-section";
import { RisksSection } from "./risks-section";
import { PledgeModal } from "./pledge-modal";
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
    minimumPledge,
    paymentMethod,
    setPaymentMethod,
    handlePledge,
    handleSelectTier,
    handleModalOpenChange,
    handleConfirmPledge,
    handleBackToAmountInput,
  } = usePledge(project);

  return (
    <>
      <div className="space-y-6">
        <ProjectHeroMedia
          name={project.name}
          seed={project.id}
          thumbnailURL={project.thumbnailURL}
          imageURLs={project.imageURLs}
          videoURL={project.videoURL}
        />

        <ProjectHeader
          project={project}
          tags={content.tags}
          campaignEnded={campaignEnded}
          onSupportClick={handlePledge}
        />

        <ProjectStatsCards project={project} />

        <ProjectFundingProgress project={project} />

        <RewardTiersSection
          tiers={project.rewardTiers ?? []}
          campaignEnded={campaignEnded}
          onSelect={handleSelectTier}
        />

        <ProjectDescriptionSection
          extendedDescription={content.extendedDescription}
          details={content.details}
        />

        {content.milestones.length > 0 && (
          <MilestonesSection milestones={content.milestones} />
        )}

        <ProjectTeamSection team={content.team} />

        <UpdatesSection updates={content.updates} />

        <RisksSection risks={content.risks} />
      </div>

      <PledgeModal
        open={showPledgeModal}
        onOpenChange={handleModalOpenChange}
        project={project}
        pledgeAmount={pledgeAmount}
        onPledgeAmountChange={setPledgeAmount}
        pledgeStatus={pledgeStatus}
        minimumPledge={minimumPledge}
        paymentMethod={paymentMethod}
        onPaymentMethodChange={setPaymentMethod}
        onConfirmPledge={handleConfirmPledge}
        onBackToAmountInput={handleBackToAmountInput}
      />
    </>
  );
}
