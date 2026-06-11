/**
 * Campaigns by Category Chart Component
 * Displays breakdown of campaign categories the supporter has backed
 */

"use client";

import { useMemo } from "react";
import { motion } from "framer-motion";
import { useTranslations } from "next-intl";
import { Doughnut } from "react-chartjs-2";
import {
  useDoughnutChartOptions,
  CHART_COLORS,
} from "../../../founder/analytics/_hooks/use-chart-options";
import type { PledgeItem } from "../_types/dashboard.types";

/** Maps raw category values from pledge data to translation keys */
const CATEGORY_KEYS: Record<string, string> = {
  Tech: "tech",
  "Food & Drink": "foodDrink",
  Fashion: "fashion",
  Education: "education",
  "Social Impact": "socialImpact",
  Creative: "creative",
};

interface CampaignsByCategoryChartProps {
  pledges: PledgeItem[];
  delay?: number;
}

export function CampaignsByCategoryChart({
  pledges,
  delay = 0.1,
}: CampaignsByCategoryChartProps) {
  const t = useTranslations("supporterDashboard.campaignsByCategory");

  const chartData = useMemo(() => {
    const counts = new Map<string, number>();
    pledges.forEach((item) => {
      counts.set(item.category, (counts.get(item.category) ?? 0) + 1);
    });
    const entries = Array.from(counts.entries());
    return {
      labels: entries.map(([category]) => {
        const key = CATEGORY_KEYS[category];
        return key ? t(`names.${key}`) : category;
      }),
      datasets: [
        {
          data: entries.map(([, count]) => count),
          backgroundColor: CHART_COLORS.pastel.slice(
            0,
            Math.max(1, entries.length),
          ),
          borderWidth: 0,
        },
      ],
    };
  }, [pledges, t]);

  const chartOptions = useDoughnutChartOptions();

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay }}
      className="lg:col-span-1 lg:row-span-1 rounded-3xl border border-border bg-[var(--surface)] p-5 shadow-sm flex flex-col"
    >
      <h3 className="text-lg font-bold text-foreground mb-3">{t("title")}</h3>
      <div className="flex items-center justify-center">
        <div className="h-44 w-44">
          <Doughnut data={chartData} options={chartOptions as any} />
        </div>
      </div>
    </motion.div>
  );
}
