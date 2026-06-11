/**
 * Project Tabs Component
 * Tab navigation for project detail sections
 */

"use client";

import { motion } from "framer-motion";
import { useTranslations } from "next-intl";

export type ProjectTab =
  | "overview"
  | "rewards"
  | "analytics"
  | "supporters"
  | "team"
  | "milestones";

interface ProjectTabsProps {
  activeTab: ProjectTab;
  onTabChange: (tab: ProjectTab) => void;
}

export function ProjectTabs({ activeTab, onTabChange }: ProjectTabsProps) {
  const t = useTranslations("founderProjectDetail.tabs");
  const tabs: { value: ProjectTab; label: string }[] = [
    { value: "overview", label: t("overview") },
    { value: "rewards", label: t("rewards") },
    { value: "analytics", label: t("analytics") },
    { value: "supporters", label: t("supporters") },
    { value: "team", label: t("team") },
    { value: "milestones", label: t("milestones") },
  ];

  return (
    <div className="flex items-center gap-4 border-b border-border">
      {tabs.map((tab) => (
        <button
          key={tab.value}
          onClick={() => onTabChange(tab.value)}
          className={`px-4 py-2 text-sm font-medium transition-colors relative ${
            activeTab === tab.value
              ? "text-accent"
              : "text-foreground/60 hover:text-foreground"
          }`}
        >
          {tab.label}
          {activeTab === tab.value && (
            <motion.div
              layoutId="activeTab"
              className="absolute bottom-0 left-0 right-0 h-0.5 bg-[var(--accent)]"
              initial={false}
              transition={{
                type: "spring",
                stiffness: 500,
                damping: 30,
              }}
            />
          )}
        </button>
      ))}
    </div>
  );
}
