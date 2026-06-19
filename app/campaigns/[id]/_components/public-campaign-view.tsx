/**
 * Public Campaign View
 *
 * Public chrome (1fund brand + log in / get started) wrapping a real,
 * Supabase-backed campaign passed in from the server page. Composes the SAME
 * reward-based detail components the supporter page uses (hero media, header,
 * stats, progress, reward tiers, description, team, updates, risks) so the two
 * views stay in lockstep. The Support / «Выбрать» actions route a visitor to
 * register instead of opening the pledge flow.
 */

"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { LanguageToggle } from "@/components/ui/language-toggle";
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

function PublicChrome({ children }: { children: React.ReactNode }) {
  const t = useTranslations("publicCampaign");
  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 border-b border-border bg-[var(--surface)]/95 backdrop-blur">
        <div className="mx-auto flex max-w-[80rem] items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
          <Link href="/" className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--accent)] text-[var(--accent-contrast)] font-bold text-lg">
              1
            </div>
            <span className="text-lg font-semibold text-foreground">1fund</span>
          </Link>
          <div className="flex items-center gap-2 sm:gap-3">
            <LanguageToggle />
            <Link
              href="/login"
              className="hidden sm:inline-flex rounded-xl border border-border px-4 py-2 text-sm font-medium text-foreground hover:bg-background transition-colors"
            >
              {t("login")}
            </Link>
            <Link
              href="/register"
              className="rounded-xl border border-[var(--foreground)] bg-[var(--foreground)] px-4 py-2 text-sm font-medium text-[var(--background)] hover:opacity-90 transition-opacity"
            >
              {t("getStarted")}
            </Link>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-[80rem] px-4 py-8 sm:px-6 lg:px-8">
        {children}
      </main>
    </div>
  );
}

export function PublicCampaignView({
  campaign,
}: {
  campaign: PublicCampaign | null;
}) {
  const t = useTranslations("publicCampaign");
  const router = useRouter();
  const [now] = useState(() => Date.now());

  if (!campaign) {
    return (
      <PublicChrome>
        <div className="mx-auto max-w-md rounded-2xl border border-border bg-[var(--surface)] p-8 text-center">
          <h1 className="mb-2 text-xl font-bold text-foreground">
            {t("notFound.title")}
          </h1>
          <p className="mb-6 text-sm text-muted">{t("notFound.description")}</p>
          <Link
            href="/"
            className="inline-block rounded-lg border border-[var(--foreground)] bg-[var(--foreground)] px-6 py-3 text-sm text-[var(--background)] hover:opacity-90 transition-opacity"
          >
            {t("notFound.browse")}
          </Link>
        </div>
      </PublicChrome>
    );
  }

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
          isPublic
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
