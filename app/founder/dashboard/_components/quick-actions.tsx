/**
 * Quick Actions Component
 * Displays quick action cards for common tasks
 */

"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { Icon } from "@/utils/icon-mapping";

interface QuickAction {
  href: string;
  icon: string;
  titleKey: string;
  descriptionKey: string;
  variant?: "primary" | "default";
}

interface QuickActionsProps {
  delay?: number;
}

const quickActions: QuickAction[] = [
  {
    href: "/founder/projects/create",
    icon: "products",
    titleKey: "createProject.title",
    descriptionKey: "createProject.description",
    variant: "primary",
  },
  {
    href: "/founder/projects",
    icon: "products",
    titleKey: "manageProjects.title",
    descriptionKey: "manageProjects.description",
    variant: "default",
  },
  // The standalone analytics page was mock-only and now redirects to the
  // dashboard; real per-campaign analytics live on each project's detail tab.
  {
    href: "/founder/supporters",
    icon: "activity",
    titleKey: "viewSupporters.title",
    descriptionKey: "viewSupporters.description",
    variant: "default",
  },
];

export function QuickActions({ delay = 0.2 }: QuickActionsProps) {
  const t = useTranslations("founderDashboard.dashboard.quickActions");

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay }}
      className="grid grid-cols-1 md:grid-cols-3 gap-4"
    >
      {quickActions.map((action) => (
        <Link key={action.href} href={action.href}>
          <motion.div
            whileHover={{ scale: 1.02, y: -2 }}
            className={`p-6 rounded-3xl ${
              action.variant === "primary"
                ? "border-2 border-dashed border-border bg-[var(--surface)] hover:border-[var(--accent)] hover:bg-[var(--accent)]/5 transition-all"
                : "border border-border bg-[var(--surface)] hover:bg-background transition-colors"
            } cursor-pointer`}
          >
            <div className="flex items-center gap-3 mb-2">
              <div
                className={`h-10 w-10 rounded-lg flex items-center justify-center ${
                  action.variant === "primary"
                    ? "bg-[var(--accent)]/20"
                    : "bg-[var(--foreground)]/5"
                }`}
              >
                <Icon
                  name={action.icon}
                  size={20}
                  className={
                    action.variant === "primary"
                      ? "text-accent"
                      : "text-foreground"
                  }
                />
              </div>
              <h3 className="font-bold text-foreground">
                {t(action.titleKey)}
              </h3>
            </div>
            <p className="text-sm text-muted">{t(action.descriptionKey)}</p>
          </motion.div>
        </Link>
      ))}
    </motion.div>
  );
}
