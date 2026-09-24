"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import Link from "next/link";
import { useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { AllOrNothingBadge } from "@/components/ui/all-or-nothing-badge";
import { formatCurrency, daysLeftUntil } from "@/utils/format";
import type { LandingCampaign } from "@/app/_data/landing";

/**
 * Featured campaigns — live active campaigns with the most reserved supporter
 * interest, fetched server-side in app/_data/landing.ts. All numbers shown are
 * reserved INTEREST, not money raised (no payment is collected in the
 * reservation era). Hidden entirely when there are no live campaigns.
 */

// Pastel colors for cards
const cardColors = [
  "bg-[#E8E3F5]", // Light purple/blue
  "bg-[#E8F5E3]", // Light green
  "bg-[#FFF8E3]", // Light yellow
];

// Simple line-art illustrations for each card
const getCardIllustration = (index: number) => {
  const illustrations = [
    // Megaphone with sound waves
    <svg
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      key="0"
      className="w-full h-full"
    >
      <path
        d="M25 45 L25 55 L40 55 L40 45 Z"
        stroke="currentColor"
        strokeWidth="2"
        fill="none"
      />
      <path
        d="M40 48 L55 40 L55 60 L40 52 Z"
        stroke="currentColor"
        strokeWidth="2"
        fill="none"
      />
      <path
        d="M55 50 Q62 46 68 50"
        stroke="currentColor"
        strokeWidth="2"
        fill="none"
      />
      <path
        d="M55 50 Q62 50 68 50"
        stroke="currentColor"
        strokeWidth="2"
        fill="none"
      />
      <path
        d="M55 50 Q62 54 68 50"
        stroke="currentColor"
        strokeWidth="2"
        fill="none"
      />
    </svg>,
    // Juggling hands with balls
    <svg
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      key="1"
      className="w-full h-full"
    >
      <path
        d="M20 70 Q18 60 22 52 Q26 48 30 52"
        stroke="currentColor"
        strokeWidth="2"
        fill="none"
      />
      <path
        d="M30 52 Q34 48 38 52"
        stroke="currentColor"
        strokeWidth="2"
        fill="none"
      />
      <circle
        cx="25"
        cy="38"
        r="5"
        stroke="currentColor"
        strokeWidth="2"
        fill="none"
      />
      <circle
        cx="35"
        cy="33"
        r="5"
        stroke="currentColor"
        strokeWidth="2"
        fill="none"
      />
      <circle
        cx="45"
        cy="38"
        r="5"
        stroke="currentColor"
        strokeWidth="2"
        fill="none"
      />
      <circle
        cx="40"
        cy="48"
        r="5"
        stroke="currentColor"
        strokeWidth="2"
        fill="none"
      />
      <path
        d="M80 70 Q82 60 78 52 Q74 48 70 52"
        stroke="currentColor"
        strokeWidth="2"
        fill="none"
      />
      <path
        d="M70 52 Q66 48 62 52"
        stroke="currentColor"
        strokeWidth="2"
        fill="none"
      />
    </svg>,
    // Media/Camera lens or circular device
    <svg
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      key="2"
      className="w-full h-full"
    >
      <circle
        cx="50"
        cy="50"
        r="25"
        stroke="currentColor"
        strokeWidth="2"
        fill="none"
      />
      <circle
        cx="50"
        cy="50"
        r="15"
        stroke="currentColor"
        strokeWidth="2"
        fill="none"
      />
      <line
        x1="50"
        y1="25"
        x2="50"
        y2="35"
        stroke="currentColor"
        strokeWidth="2"
      />
      <line
        x1="50"
        y1="65"
        x2="50"
        y2="75"
        stroke="currentColor"
        strokeWidth="2"
      />
      <line
        x1="25"
        y1="50"
        x2="35"
        y2="50"
        stroke="currentColor"
        strokeWidth="2"
      />
      <line
        x1="65"
        y1="50"
        x2="75"
        y2="50"
        stroke="currentColor"
        strokeWidth="2"
      />
    </svg>,
  ];
  return illustrations[index % illustrations.length];
};

// Display-only translation keys (under landing.categories.names) for the
// canonical category data values; unknown values fall back to the raw value.
const CATEGORY_KEYS: Record<string, string> = {
  Tech: "tech",
  "Food & Drink": "foodDrink",
  Fashion: "fashion",
  Education: "education",
  "Social Impact": "socialImpact",
  Creative: "creative",
};

export default function FeaturedStartups({
  projects,
}: {
  projects: LandingCampaign[];
}) {
  // Do not mount a scroll observer when an empty catalogue has no target.
  if (projects.length === 0) return null;
  return <FeaturedCampaigns projects={projects} />;
}

function FeaturedCampaigns({ projects }: { projects: LandingCampaign[] }) {
  const t = useTranslations("landing.featured");
  const tCategories = useTranslations("landing.categories");
  const sectionRef = useRef<HTMLElement>(null);
  // Captured once on mount so render stays pure (react-hooks/purity)
  const [now] = useState(() => Date.now());

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });

  // Parallax effect: white card moves up slightly as you scroll
  const y = useTransform(scrollYProgress, [0, 1], [50, -30]);
  const opacity = useTransform(
    scrollYProgress,
    [0, 0.2, 0.8, 1],
    [0, 1, 1, 0.9],
  );

  return (
    <>
      <section
        ref={sectionRef}
        id="campaigns"
        className="py-20 md:py-32 bg-background relative"
      >
        <div className="max-w-[90rem] mx-auto px-4 sm:px-6 lg:px-8">
          {/* Top Section: Label and Heading */}
          <div className="grid md:grid-cols-2 gap-8 md:gap-16 mb-12">
            {/* Left: Label */}
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.6 }}
              className="flex items-center gap-2"
            >
              <span className="w-1.5 h-1.5 bg-[var(--foreground)] rounded-full"></span>
              <span className="text-base md:text-lg font-semibold text-foreground">
                {t("label")}
              </span>
            </motion.div>

            {/* Right: Large Heading */}
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.6, delay: 0.1 }}
            >
              <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold text-foreground leading-tight text-right">
                {t("heading")}
              </h2>
            </motion.div>
          </div>

          {/* Single White Box with All Projects */}
          <motion.div
            style={{ y, opacity }}
            className="bg-white rounded-3xl p-8 md:p-12 lg:p-16"
          >
            {/* Projects List */}
            <div className="space-y-16 md:space-y-20 lg:space-y-24">
              {projects.map((project, index) => {
                const isEven = index % 2 === 0; // Even index: image left, content right
                const categoryLabel = project.category
                  ? CATEGORY_KEYS[project.category]
                    ? tCategories(`names.${CATEGORY_KEYS[project.category]}`)
                    : project.category
                  : null;

                return (
                  <motion.div
                    key={project.id}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: "-50px" }}
                    transition={{ duration: 0.5, delay: index * 0.1 }}
                  >
                    <div
                      className={`grid md:grid-cols-2 gap-12 md:gap-16 ${
                        isEven ? "" : "md:grid-flow-dense"
                      }`}
                    >
                      {/* Image Panel — a real link so the card is crawlable
                          and middle-click/new-tab work */}
                      <Link
                        href={`/campaigns/${project.slug}`}
                        className={`relative block text-left transition-transform hover:scale-[1.02] active:scale-[0.98] ${
                          isEven ? "" : "md:col-start-2"
                        }`}
                      >
                        <div
                          className={`${cardColors[index % cardColors.length]} rounded-2xl aspect-[4/3] flex items-center justify-center border border-border hover:border-[var(--foreground)] transition-all overflow-hidden cursor-pointer`}
                        >
                          <div className="w-full h-full flex items-center justify-center p-8">
                            <div className="w-48 h-48 text-foreground">
                              {getCardIllustration(index)}
                            </div>
                          </div>
                        </div>
                      </Link>

                      {/* Content Panel */}
                      <div
                        className={`space-y-6 ${
                          isEven ? "" : "md:col-start-1 md:row-start-1"
                        }`}
                      >
                        {/* Category */}
                        {categoryLabel && (
                          <div className="flex items-center gap-2">
                            <span className="w-1.5 h-1.5 bg-[var(--foreground)] rounded-full"></span>
                            <span className="text-sm font-normal text-foreground">
                              {categoryLabel}
                            </span>
                          </div>
                        )}

                        {/* Project Name */}
                        <Link
                          href={`/campaigns/${project.slug}`}
                          className="block text-4xl md:text-5xl font-bold text-foreground underline decoration-2 underline-offset-8 text-left cursor-pointer hover:opacity-80 transition-opacity"
                        >
                          {project.name}
                        </Link>

                        {/* Description */}
                        <p className="text-base md:text-lg text-foreground leading-relaxed">
                          {project.shortDescription}
                        </p>

                        {/* Reserved-interest progress */}
                        <div className="space-y-3">
                          <div className="flex items-center justify-between text-sm font-medium text-foreground">
                            <span>
                              {t("percentReserved", {
                                progress: project.interestPercent,
                              })}
                            </span>
                            <span>
                              {t("daysLeft", {
                                count: daysLeftUntil(project.deadline, now),
                              })}
                            </span>
                          </div>
                          <div className="h-2.5 w-full rounded-full bg-background border border-border overflow-hidden">
                            <div
                              className="h-full rounded-full bg-emerald-500 transition-all"
                              style={{
                                width: `${Math.min(project.interestPercent, 100)}%`,
                              }}
                            />
                          </div>
                          <div className="flex flex-wrap items-center gap-x-6 gap-y-1 text-sm text-muted">
                            <span>
                              {t("goal", {
                                goal: formatCurrency(project.fundingGoal),
                              })}
                            </span>
                            <span>
                              {t("interestedCount", {
                                count: project.reserversCount,
                              })}
                            </span>
                          </div>
                          <AllOrNothingBadge />
                        </div>

                        {/* Tags */}
                        <div className="flex flex-wrap gap-2">
                          {project.tags.map((tag, tagIndex) => (
                            <span
                              key={tagIndex}
                              className="bg-background text-foreground px-4 py-2 rounded-lg text-sm font-normal border border-border"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>

            {/* See All Projects Button - Centered */}
            <div className="mt-12 pt-12 flex justify-center">
              <motion.button
                onClick={() => {
                  const element = document.querySelector("#campaigns");
                  if (element) {
                    element.scrollIntoView({ behavior: "smooth" });
                  }
                }}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="relative border border-[var(--foreground)] bg-transparent text-foreground px-8 py-3 text-sm font-normal hover:opacity-90 transition-opacity"
              >
                <span className="relative z-10">{t("seeAll")}</span>
                {/* Double outline effect */}
                <span className="absolute inset-0 border border-[var(--foreground)] translate-x-[2px] translate-y-[2px] opacity-50"></span>
              </motion.button>
            </div>
          </motion.div>
        </div>
      </section>
    </>
  );
}
