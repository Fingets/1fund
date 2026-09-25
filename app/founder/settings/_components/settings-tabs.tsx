/**
 * Settings Tabs Component
 * Tab navigation for settings sections
 */

"use client";

import { useTranslations } from "next-intl";
import {
  PAYMENTS_ENABLED,
  IDENTITY_VERIFICATION_ENABLED,
} from "@/constants/features";
import type { SettingsTab } from "../_types/settings.types";

interface SettingsTabsProps {
  activeTab: SettingsTab;
  onTabChange: (tab: SettingsTab) => void;
}

export function SettingsTabs({ activeTab, onTabChange }: SettingsTabsProps) {
  const t = useTranslations("founderSettings.tabs");

  const tabs: { value: SettingsTab; label: string }[] = [
    { value: "security", label: t("security") },
    ...(IDENTITY_VERIFICATION_ENABLED
      ? [{ value: "verification" as SettingsTab, label: t("verification") }]
      : []),
    // Payment methods are mock-only — hidden for the no-payment launch
    ...(PAYMENTS_ENABLED
      ? [{ value: "payment" as SettingsTab, label: t("payment") }]
      : []),
    { value: "preferences", label: t("preferences") },
  ];

  return (
    <div className="flex items-center gap-4 border-b border-border">
      {tabs.map((tab) => (
        <button
          key={tab.value}
          onClick={() => onTabChange(tab.value)}
          className={`px-4 py-2 text-sm font-medium transition-colors ${
            activeTab === tab.value
              ? "border-b-2 border-[var(--accent)] text-accent"
              : "text-foreground/60 hover:text-foreground"
          }`}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}
