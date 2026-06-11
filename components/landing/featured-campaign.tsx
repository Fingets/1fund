"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import projectsData from "@/mock/projects.json";
import { formatCurrency } from "@/utils/format";
import { AllOrNothingBadge } from "@/components/ui/all-or-nothing-badge";

type Project = {
  id: string;
  name: string;
  shortDescription: string;
  fundingGoal: number;
  fundsRaised?: number;
  progress: number;
  founder: string;
  backersCount?: number;
  rewardPreview?: string;
  campaignEndDate?: string;
};

/**
 * The spotlight campaign: the active campaign with the most momentum
 * (highest progress that hasn't yet reached its goal), so the homepage
 * always features a live, close-but-not-finished campaign. Falls back to
 * the highest-progress campaign overall if none are still running.
 */
function selectFeatured(projects: Project[], now: number): Project | null {
  if (projects.length === 0) return null;
  const live = projects.filter(
    (p) =>
      p.campaignEndDate !== undefined &&
      new Date(p.campaignEndDate).getTime() > now &&
      p.progress < 100,
  );
  const pool = live.length > 0 ? live : projects;
  return [...pool].sort((a, b) => b.progress - a.progress)[0];
}

export default function FeaturedCampaign() {
  const t = useTranslations("landing.featuredCampaign");
  const router = useRouter();
  // Captured once on mount so render stays pure (react-hooks/purity)
  const [now] = useState(() => Date.now());

  const featured = selectFeatured(projectsData as Project[], now);
  if (!featured) return null;

  const daysLeft = featured.campaignEndDate
    ? Math.max(
        0,
        Math.ceil(
          (new Date(featured.campaignEndDate).getTime() - now) /
            (1000 * 60 * 60 * 24),
        ),
      )
    : 0;
  const raised =
    featured.fundsRaised ??
    Math.round((featured.fundingGoal * featured.progress) / 100);

  return (
    <section className="py-20 md:py-28 bg-background">
      <div className="max-w-[90rem] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Label */}
        <motion.div
          initial={{ opacity: 0, x: -30 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.6 }}
          className="flex items-center gap-2 mb-8"
        >
          <span className="w-1.5 h-1.5 bg-[var(--foreground)] rounded-full"></span>
          <span className="text-base md:text-lg font-semibold text-foreground">
            {t("label")}
          </span>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="bg-white rounded-3xl border border-border p-8 md:p-12 lg:p-16 grid lg:grid-cols-2 gap-10 lg:gap-16 items-center"
        >
          {/* Visual */}
          <div className="bg-[#E8E3F5] rounded-2xl aspect-[4/3] flex items-center justify-center border border-border p-10">
            <span className="text-6xl md:text-7xl font-bold text-foreground/80 text-center leading-tight">
              {featured.progress}%
            </span>
          </div>

          {/* Content */}
          <div className="space-y-6">
            <span className="inline-block px-3 py-1 text-xs font-semibold rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700">
              {t("almostThere")}
            </span>

            <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-foreground leading-tight">
              {featured.name}
            </h2>

            <p className="text-base md:text-lg text-foreground leading-relaxed line-clamp-4">
              {featured.shortDescription}
            </p>

            {/* Progress */}
            <div className="space-y-3">
              <div className="flex items-center justify-between text-sm font-medium text-foreground">
                <span>{t("percentFunded", { progress: featured.progress })}</span>
                <span>{t("daysLeft", { count: daysLeft })}</span>
              </div>
              <div className="h-2.5 w-full rounded-full bg-background border border-border overflow-hidden">
                <div
                  className="h-full rounded-full bg-emerald-500 transition-all"
                  style={{ width: `${Math.min(featured.progress, 100)}%` }}
                />
              </div>
              <div className="flex flex-wrap items-center gap-x-6 gap-y-1 text-sm text-muted">
                <span>
                  {t("raisedOfGoal", {
                    raised: formatCurrency(raised),
                    goal: formatCurrency(featured.fundingGoal),
                  })}
                </span>
                {typeof featured.backersCount === "number" && (
                  <span>
                    {t("supportersCount", { count: featured.backersCount })}
                  </span>
                )}
              </div>
              {featured.rewardPreview && (
                <p className="text-sm font-medium text-emerald-700">
                  {featured.rewardPreview}
                </p>
              )}
            </div>

            <AllOrNothingBadge />

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <motion.button
                onClick={() => router.push("/register")}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="bg-[var(--foreground)] text-[var(--background)] px-8 py-3 text-sm font-normal hover:opacity-90 transition-opacity rounded-sm"
              >
                {t("backThisCampaign")}
              </motion.button>
              <button
                onClick={() => {
                  const el = document.querySelector("#campaigns");
                  if (el) el.scrollIntoView({ behavior: "smooth" });
                }}
                className="border border-[var(--foreground)] bg-transparent text-foreground px-8 py-3 text-sm font-normal hover:opacity-90 transition-opacity rounded-sm"
              >
                {t("browseAll")}
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
