/**
 * Public Campaign View
 *
 * Public chrome (1fund brand + log in / get started) wrapping a real,
 * Neon-backed campaign passed in from the server page. Composes the SAME
 * reward-based detail components the supporter page uses (hero media, header,
 * stats, progress, reward tiers, description, team, updates, risks) so the two
 * views stay in lockstep. The Support / «Выбрать» actions route a visitor to
 * register instead of opening the pledge flow.
 */

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import TopNavbar from "@/components/landing/top-navbar";
import {
  ProjectHeroMedia,
  ProjectHeader,
  ProjectStatsCards,
  ProjectFundingProgress,
  RewardTiersSection,
  ProjectDescriptionSection,
  ProjectTeamSection,
  UpdatesSection,
  RisksSection,
} from "@/app/supporter/projects/[id]/_components";
import type {
  Project,
  ProjectDetails,
} from "@/app/supporter/projects/_types/project.types";
import type {
  RewardTier,
  CampaignUpdate,
} from "@/app/founder/projects/_types/project.types";
import type { TeamMember } from "@/app/supporter/projects/[id]/_types/project-growth.types";
import type { PublicCampaign } from "../_data/get-campaign";

export function PublicChrome({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-background">
      <TopNavbar />
      <main className="mx-auto max-w-[80rem] px-4 py-8 sm:px-6 lg:px-8">
        {children}
      </main>
    </div>
  );
}

export function PublicCampaignView({ campaign }: { campaign: PublicCampaign }) {
  const router = useRouter();
  const [now] = useState(() => Date.now());

  const campaignEnded = new Date(campaign.deadline).getTime() < now;
  const goToRegister = () => router.push("/register");

  const tiers: RewardTier[] = campaign.tiers.map((tier) => ({
    id: tier.id,
    name: tier.name,
    amountUZS: Number(tier.amount_uzs),
    description: tier.description,
    estimatedDelivery: tier.estimated_delivery,
    quantityLimit: tier.quantity_limit ?? undefined,
    slotsLeft:
      tier.quantity_limit != null
        ? Math.max(0, tier.quantity_limit - tier.slots_taken)
        : undefined,
    isPopular: Boolean(tier.is_popular),
  }));

  const team: TeamMember[] = campaign.team.map((m) => ({
    name: m.name,
    role: m.role,
    joined: "",
    experience: "",
    image: m.image_url ?? undefined,
    description: m.description ?? undefined,
  }));

  const updates: CampaignUpdate[] = campaign.updates.map((u) => ({
    id: u.id,
    title: u.title,
    body: u.body,
    createdAt: u.created_at,
  }));

  const details: ProjectDetails = {
    problem: campaign.problem ?? "",
    solution: campaign.solution ?? "",
    market: "",
    traction: "",
    team: "",
    milestones: [],
  };

  // Map the live campaign onto the shape the shared detail components expect.
  const project: Project = {
    id: campaign.id,
    campaignId: campaign.id,
    name: campaign.name,
    shortDescription: campaign.short_description,
    fundingGoal: Number(campaign.funding_goal),
    fundsRaised: campaign.fundsRaised,
    progress: campaign.progress,
    thumbnailURL: campaign.thumbnail_url ?? "",
    imageURLs: (campaign.image_urls as string[] | null) ?? [],
    videoURL: campaign.video_url ?? undefined,
    fundingType: "reward",
    tags: (campaign.tags as string[] | null) ?? [],
    category: campaign.category ?? undefined,
    founder: campaign.founderName,
    creatorVerified: campaign.founderVerified,
    rewardTiers: tiers,
    backersCount: campaign.backersCount,
    minimumContribution: campaign.minimumContribution,
    rewardsAvailable: tiers.length,
    rewardSlotsLeft: campaign.rewardSlotsLeft ?? undefined,
    campaignEndDate: campaign.deadline,
  };

  return (
    <PublicChrome>
      <div className="space-y-6">
        <ProjectHeroMedia
          name={campaign.name}
          seed={campaign.id}
          thumbnailURL={campaign.thumbnail_url ?? undefined}
          imageURLs={project.imageURLs}
          videoURL={project.videoURL}
        />

        <ProjectHeader
          project={project}
          tags={project.tags ?? []}
          campaignEnded={campaignEnded}
          onSupportClick={goToRegister}
        />

        <ProjectStatsCards project={project} />

        <ProjectFundingProgress project={project} />

        <RewardTiersSection
          tiers={tiers}
          campaignEnded={campaignEnded}
          onSelect={goToRegister}
        />

        <ProjectDescriptionSection
          extendedDescription={
            campaign.full_description || campaign.short_description
          }
          details={details}
        />

        <ProjectTeamSection team={team} />

        <UpdatesSection updates={updates} />

        <RisksSection risks={campaign.risks ?? null} />
      </div>
    </PublicChrome>
  );
}
