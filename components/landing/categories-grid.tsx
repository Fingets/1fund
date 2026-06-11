"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import {
  Cpu,
  UtensilsCrossed,
  Shirt,
  GraduationCap,
  HeartHandshake,
  Palette,
  type LucideIcon,
} from "lucide-react";
import { useTranslations } from "next-intl";
import projectsData from "@/mock/projects.json";
import {
  PROJECT_CATEGORIES,
  type ProjectCategory,
} from "@/constants/categories";

// Display-only translation keys for the canonical category values; the
// underlying values stay untouched (they're used in links and filters).
const CATEGORY_KEYS: Record<ProjectCategory, string> = {
  Tech: "tech",
  "Food & Drink": "foodDrink",
  Fashion: "fashion",
  Education: "education",
  "Social Impact": "socialImpact",
  Creative: "creative",
};

// Presentational metadata for each canonical category
const categoryMeta: Record<
  ProjectCategory,
  { icon: LucideIcon; color: string }
> = {
  Tech: { icon: Cpu, color: "from-blue-500/20 to-cyan-500/20" },
  "Food & Drink": {
    icon: UtensilsCrossed,
    color: "from-orange-500/20 to-amber-500/20",
  },
  Fashion: { icon: Shirt, color: "from-pink-500/20 to-rose-500/20" },
  Education: {
    icon: GraduationCap,
    color: "from-indigo-500/20 to-blue-500/20",
  },
  "Social Impact": {
    icon: HeartHandshake,
    color: "from-green-500/20 to-emerald-500/20",
  },
  Creative: { icon: Palette, color: "from-violet-500/20 to-purple-500/20" },
};

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.08,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5 },
  },
};

export default function CategoriesGrid() {
  const t = useTranslations("landing.categories");

  // Live campaign counts from the same mock data the browse page uses
  const campaignCounts = (projectsData as { category?: string }[]).reduce(
    (counts, project) => {
      if (project.category) {
        counts[project.category] = (counts[project.category] || 0) + 1;
      }
      return counts;
    },
    {} as Record<string, number>,
  );

  return (
    <section className="py-20 md:py-32 bg-background">
      <div className="max-w-[90rem] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Top Section: Label and Heading */}
        <div className="grid md:grid-cols-2 gap-8 md:gap-16 mb-12">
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

        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-50px" }}
          className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 md:gap-6"
        >
          {PROJECT_CATEGORIES.map((category) => {
            const { icon: CategoryIcon, color } = categoryMeta[category];
            const count = campaignCounts[category] || 0;

            return (
              <motion.div key={category} variants={itemVariants}>
                <Link
                  href={`/supporter/projects?category=${encodeURIComponent(category)}`}
                  className="group block h-full"
                >
                  <motion.div
                    whileHover={{ y: -6 }}
                    whileTap={{ scale: 0.98 }}
                    className="relative h-full rounded-2xl border border-border bg-white p-6 shadow-sm hover:shadow-lg transition-all duration-300 overflow-hidden"
                  >
                    {/* Gradient background on hover */}
                    <div
                      className={`absolute inset-0 bg-gradient-to-br ${color} opacity-0 group-hover:opacity-100 transition-opacity duration-300`}
                    />

                    <div className="relative flex flex-col items-center text-center gap-3">
                      <div className="h-12 w-12 rounded-2xl bg-background border border-border flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                        <CategoryIcon size={24} className="text-foreground" />
                      </div>
                      <h3 className="font-semibold text-sm md:text-base text-foreground">
                        {t(`names.${CATEGORY_KEYS[category]}`)}
                      </h3>
                      <p className="text-xs text-muted">
                        {count > 0
                          ? t("campaignCount", { count })
                          : t("explore")}
                      </p>
                    </div>
                  </motion.div>
                </Link>
              </motion.div>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
}
