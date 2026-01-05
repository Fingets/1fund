/**
 * Settings Tabs Component
 * Tab navigation for settings sections
 */

"use client";

import type { SettingsTab } from "../_types/settings.types";

interface SettingsTabsProps {
  activeTab: SettingsTab;
  onTabChange: (tab: SettingsTab) => void;
}

export function SettingsTabs({ activeTab, onTabChange }: SettingsTabsProps) {
  const tabs: { value: SettingsTab; label: string }[] = [
    { value: "security", label: "Security" },
    { value: "verification", label: "Verification" },
    { value: "payment", label: "Payment" },
    { value: "notifications", label: "Notifications" },
    { value: "preferences", label: "Preferences" },
  ];

  return (
    <div className="flex items-center gap-4 border-b border-[var(--border)]">
      {tabs.map((tab) => (
        <button
          key={tab.value}
          onClick={() => onTabChange(tab.value)}
          className={`px-4 py-2 text-sm font-medium transition-colors ${
            activeTab === tab.value
              ? "border-b-2 border-[var(--accent)] text-[var(--accent)]"
              : "text-[var(--foreground)]/60 hover:text-[var(--foreground)]"
          }`}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}
