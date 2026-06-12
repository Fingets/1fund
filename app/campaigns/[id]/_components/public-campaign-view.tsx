/**
 * Public Campaign View
 *
 * Public chrome (1Fund brand + log in / get started) wrapping a real,
 * Supabase-backed campaign passed in from the server page. Reuses the
 * clean-mapping detail components (header/stats/funding) and purpose-builds the
 * About / reward tiers / team / updates sections from the live data. In this
 * public view the Support button routes a visitor to register.
 */

"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { LanguageToggle } from "@/components/ui/language-toggle";
import { CampaignImage } from "@/components/ui/campaign-image";
import { InitialAvatar } from "@/components/ui/initial-avatar";
import {
  ProjectHeader,
  ProjectStatsCards,
  ProjectFundingProgress,
} from "@/app/supporter/projects/[id]/_components";
import { formatCurrency, formatDelivery } from "@/utils/format";
import type { Project } from "@/app/supporter/projects/_types/project.types";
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
            <span className="text-lg font-semibold text-foreground">1Fund</span>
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
  const daysLeft = Math.max(
    0,
    Math.ceil(
      (new Date(campaign.deadline).getTime() - now) / (1000 * 60 * 60 * 24),
    ),
  );

  // Map the live campaign onto the shape the reused detail components expect.
  const project: Project = {
    id: campaign.id,
    name: campaign.name,
    shortDescription: campaign.short_description,
    fundingGoal: Number(campaign.funding_goal),
    fundsRaised: campaign.fundsRaised,
    progress: campaign.progress,
    thumbnailURL: "",
    fundingType: "reward",
    tags: (campaign.tags as string[] | null) ?? [],
    category: campaign.category ?? undefined,
    founder: campaign.founderName,
    backersCount: campaign.backersCount,
    minimumContribution: campaign.minimumContribution,
    rewardsAvailable: campaign.tiers.length,
    rewardSlotsLeft: campaign.rewardSlotsLeft ?? undefined,
    campaignEndDate: campaign.deadline,
  };

  return (
    <PublicChrome>
      <div className="space-y-6">
        <CampaignImage
          name={campaign.name}
          imageUrl={campaign.thumbnail_url ?? undefined}
          seed={campaign.id}
          className="h-44 w-full rounded-2xl md:h-60"
        />

        <ProjectHeader
          project={project}
          tags={project.tags ?? []}
          campaignEnded={campaignEnded}
          isPublic
          onSupportClick={() => router.push("/register")}
        />

        <ProjectStatsCards project={project} />

        <ProjectFundingProgress project={project} />

        {/* Funding summary */}
        <div className="flex flex-wrap items-center gap-x-6 gap-y-1 rounded-xl border border-border bg-[var(--surface)] px-6 py-4 text-sm shadow-sm">
          <span className="font-semibold text-foreground">
            {t("fundingRaised", {
              raised: formatCurrency(campaign.fundsRaised),
              goal: formatCurrency(Number(campaign.funding_goal)),
            })}
          </span>
          <span className="text-muted">
            {t("fundingBackers", { count: campaign.backersCount })}
          </span>
          <span className="text-muted">
            {campaignEnded
              ? t("campaignEnded")
              : t("fundingDaysLeft", { count: daysLeft })}
          </span>
        </div>

        {/* About */}
        {(campaign.full_description || campaign.short_description) && (
          <section className="rounded-xl border border-border bg-[var(--surface)] p-6 shadow-sm">
            <h2 className="mb-3 text-lg font-semibold text-foreground">
              {t("about")}
            </h2>
            <p className="whitespace-pre-line text-sm leading-relaxed text-foreground">
              {campaign.full_description || campaign.short_description}
            </p>
          </section>
        )}

        {/* Reward tiers */}
        {campaign.tiers.length > 0 && (
          <section className="rounded-xl border border-border bg-[var(--surface)] p-6 shadow-sm">
            <h2 className="mb-4 text-lg font-semibold text-foreground">
              {t("rewardsTitle")}
            </h2>
            <div className="grid gap-4 md:grid-cols-2">
              {campaign.tiers.map((tier) => {
                const left =
                  tier.quantity_limit != null
                    ? Math.max(0, tier.quantity_limit - tier.slots_taken)
                    : null;
                return (
                  <div
                    key={tier.id}
                    className="rounded-xl border border-border bg-background p-4"
                  >
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="font-semibold text-foreground">
                        {tier.name}
                      </span>
                      <span className="whitespace-nowrap text-sm font-medium text-accent">
                        {t("rewardFrom", {
                          amount: formatCurrency(Number(tier.amount_uzs)),
                        })}
                      </span>
                    </div>
                    <p className="mt-1 text-sm text-muted">{tier.description}</p>
                    <div className="mt-3 flex items-center justify-between text-xs">
                      <span className="text-muted">
                        {t("rewardDelivery", {
                          date: formatDelivery(tier.estimated_delivery),
                        })}
                      </span>
                      {left != null && (
                        <span
                          className={
                            left === 0
                              ? "font-medium text-red-600"
                              : "text-muted"
                          }
                        >
                          {left === 0
                            ? t("rewardSoldOut")
                            : t("rewardSlotsLeft", { count: left })}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* Team */}
        {campaign.team.length > 0 && (
          <section className="rounded-xl border border-border bg-[var(--surface)] p-6 shadow-sm">
            <h2 className="mb-4 text-lg font-semibold text-foreground">
              {t("teamTitle")}
            </h2>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {campaign.team.map((m) => (
                <div key={m.id} className="flex items-start gap-3">
                  <InitialAvatar
                    name={m.name}
                    className="h-10 w-10 flex-shrink-0 text-base"
                  />
                  <div className="min-w-0">
                    <div className="font-medium text-foreground">{m.name}</div>
                    <div className="text-xs text-accent">{m.role}</div>
                    {m.description && (
                      <p className="mt-1 text-xs text-muted">{m.description}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Latest updates */}
        {campaign.updates.length > 0 && (
          <section className="rounded-xl border border-border bg-[var(--surface)] p-6 shadow-sm">
            <h2 className="mb-4 text-lg font-semibold text-foreground">
              {t("updatesTitle")}
            </h2>
            <div className="space-y-4">
              {campaign.updates.slice(0, 3).map((u) => (
                <div
                  key={u.id}
                  className="border-l-2 border-border pl-4"
                >
                  <div className="font-medium text-foreground">{u.title}</div>
                  <p className="mt-1 text-sm leading-relaxed text-muted">
                    {u.body}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </PublicChrome>
  );
}
