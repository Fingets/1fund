"use client";

import projectsData from "@/mock/projects.json";
import { motion, useScroll, useTransform } from "framer-motion";
import { useRouter } from "next/navigation";
import { useRef } from "react";
import { useTranslations } from "next-intl";
import { AllOrNothingBadge } from "@/components/ui/all-or-nothing-badge";

type Project = {
  id: string;
  name: string;
  shortDescription: string;
  fundingGoal: number;
  fundsRaised?: number;
  progress: number;
  thumbnailURL: string;
  fundingType: string;
  tags?: string[];
  founder: string;
  // Reward-based
  backersCount?: number;
  minimumContribution?: number;
  rewardsAvailable?: number;
  rewardPreview?: string;
  campaignEndDate?: string;
};

// Days remaining until campaign deadline (never negative)
const getDaysLeft = (endDate?: string): number => {
  if (!endDate) return 0;
  const diff = new Date(endDate).getTime() - Date.now();
  return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)));
};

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

// Get multiple tags for each project
const getProjectTags = (project: Project): string[] => {
  return project.tags || [];
};

// Display-only translation keys for fundingType data values (the underlying
// value stays untouched); unknown values fall back to the raw transform.
const FUNDING_TYPE_KEYS: Record<string, string> = {
  reward: "fundingType.reward",
};

// Extended descriptions for projects
const getExtendedDescription = (project: Project): string => {
  const descriptions: Record<string, string> = {
    "1": "EcoTech Solutions is revolutionizing the renewable energy sector with breakthrough solar panel technology that increases efficiency by 40% compared to traditional panels. Our innovative design uses advanced materials and smart tracking systems to maximize energy capture throughout the day. With a proven prototype and strong market demand, we're positioned to become a leader in sustainable energy solutions. Our team combines decades of engineering expertise with a passion for environmental impact, making clean energy more accessible and affordable for businesses and homeowners worldwide.",
    "2": "HealthAI Diagnostics leverages cutting-edge artificial intelligence to transform early disease detection and medical diagnostics. Our platform analyzes medical imaging, lab results, and patient data with unprecedented accuracy, helping healthcare providers identify conditions at their earliest stages when treatment is most effective. By combining machine learning algorithms with clinical expertise, we're making advanced diagnostic capabilities available to healthcare facilities of all sizes. Our technology has already shown promising results in pilot programs, demonstrating significant improvements in detection rates and patient outcomes.",
    "3": "FoodWaste Zero addresses the critical issue of food waste by creating a seamless connection between restaurants, grocery stores, and food banks. Our mobile platform enables businesses to quickly donate surplus food while helping food banks efficiently distribute resources to those in need. With real-time inventory tracking and automated matching algorithms, we're reducing food waste while fighting hunger in communities across the country. Our impact-driven approach has already diverted thousands of pounds of food from landfills, creating both environmental and social value.",
    "4": "EduStream is transforming online education through an interactive learning platform that makes complex subjects accessible and engaging. Our adaptive learning technology personalizes content delivery based on each student's learning style and pace, resulting in improved comprehension and retention rates. With comprehensive course libraries spanning STEM, business, and creative fields, we're democratizing access to quality education. Our platform serves students, professionals, and lifelong learners, providing flexible learning paths that fit modern lifestyles.",
    "5": "FitTrack Pro combines wearable technology with AI-powered analytics to deliver personalized fitness and health insights. Our smart devices track activity, sleep, and vital signs, while our platform provides actionable recommendations tailored to individual goals and health profiles. By integrating seamlessly with healthcare providers, we're bridging the gap between fitness tracking and medical care. Our comprehensive approach to wellness has helped thousands of users achieve their health objectives through data-driven insights and personalized coaching.",
    "6": "GreenLogistics is revolutionizing supply chain management with sustainable transportation solutions that reduce carbon emissions while improving efficiency. Our platform optimizes routes, consolidates shipments, and promotes the use of electric and hybrid vehicles across logistics networks. By connecting shippers with eco-friendly carriers, we're making sustainable shipping accessible and cost-effective. Our technology has already helped partners reduce their carbon footprint by over 30% while maintaining competitive delivery times and costs.",
  };
  return (
    descriptions[project.id] ||
    project.shortDescription +
      " This innovative solution addresses critical market needs through cutting-edge technology and strategic partnerships, positioning itself as a leader in its industry with strong growth potential and scalable business model."
  );
};

export default function FeaturedStartups() {
  const t = useTranslations("landing.featured");
  const router = useRouter();
  const projects = projectsData as Project[];
  const sectionRef = useRef<HTMLElement>(null);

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

  // Show featured projects (max 4)
  const visibleProjects = projects.slice(0, 4);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("uz-UZ", {
      style: "currency",
      currency: "UZS",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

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
              {visibleProjects.map((project, index) => {
                const isEven = index % 2 === 0; // Even index: image left, content right
                const extendedDescription = getExtendedDescription(project);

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
                      {/* Image Panel */}
                      <motion.button
                        onClick={() => router.push("/register")}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        className={`relative text-left ${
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
                      </motion.button>

                      {/* Content Panel */}
                      <div
                        className={`space-y-6 ${
                          isEven ? "" : "md:col-start-1 md:row-start-1"
                        }`}
                      >
                        {/* Project Type */}
                        <div className="flex items-center gap-2">
                          <span className="w-1.5 h-1.5 bg-[var(--foreground)] rounded-full"></span>
                          <span className="text-sm font-normal text-foreground capitalize">
                            {FUNDING_TYPE_KEYS[project.fundingType]
                              ? t(FUNDING_TYPE_KEYS[project.fundingType])
                              : project.fundingType.replace("-", " ")}
                          </span>
                        </div>

                        {/* Project Name */}
                        <motion.button
                          onClick={() => router.push("/register")}
                          className="text-4xl md:text-5xl font-bold text-foreground underline decoration-2 underline-offset-8 text-left cursor-pointer hover:opacity-80 transition-opacity"
                        >
                          {project.name}
                        </motion.button>

                        {/* Extended Description */}
                        <p className="text-base md:text-lg text-foreground leading-relaxed">
                          {extendedDescription}
                        </p>

                        {/* Funding Progress */}
                        <div className="space-y-3">
                          <div className="flex items-center justify-between text-sm font-medium text-foreground">
                            <span>
                              {t("percentFunded", {
                                progress: project.progress,
                              })}
                            </span>
                            <span>
                              {t("daysLeft", {
                                count: getDaysLeft(project.campaignEndDate),
                              })}
                            </span>
                          </div>
                          <div className="h-2.5 w-full rounded-full bg-background border border-border overflow-hidden">
                            <div
                              className="h-full rounded-full bg-emerald-500 transition-all"
                              style={{
                                width: `${Math.min(project.progress, 100)}%`,
                              }}
                            />
                          </div>
                          <div className="flex flex-wrap items-center gap-x-6 gap-y-1 text-sm text-muted">
                            <span>
                              {t("goal", {
                                goal: formatCurrency(project.fundingGoal),
                              })}
                            </span>
                            {typeof project.backersCount === "number" && (
                              <span>
                                {t("supportersCount", {
                                  count: project.backersCount,
                                })}
                              </span>
                            )}
                          </div>
                          {project.rewardPreview && (
                            <p className="text-sm font-medium text-emerald-700">
                              {project.rewardPreview}
                            </p>
                          )}
                          <AllOrNothingBadge />
                        </div>

                        {/* Tags */}
                        <div className="flex flex-wrap gap-2">
                          {getProjectTags(project).map((tag, tagIndex) => (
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
