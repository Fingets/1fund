/**
 * Campaign Status Filter Component
 * Filter buttons for campaign status
 */

"use client";

import { useTranslations } from "next-intl";

interface StatusFilterProps {
  selectedStatus: string;
  onStatusChange: (status: string) => void;
}

export function StatusFilter({
  selectedStatus,
  onStatusChange,
}: StatusFilterProps) {
  const t = useTranslations("founderProjects.statusFilter");

  // `value` is data (used by the filter hook) — only the label is translated
  const statuses = [
    { value: "all", labelKey: "all" },
    { value: "active", labelKey: "active" },
    { value: "submitted", labelKey: "submitted" },
    { value: "successful", labelKey: "successful" },
    { value: "ended", labelKey: "ended" },
    { value: "draft", labelKey: "draft" },
  ];

  return (
    <div className="flex items-center gap-3">
      {statuses.map((status) => (
        <button
          key={status.value}
          onClick={() => onStatusChange(status.value)}
          className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
            selectedStatus === status.value
              ? "bg-[var(--accent)] text-[var(--accent-contrast)]"
              : "bg-[var(--surface)] border border-border hover:bg-background"
          }`}
        >
          {t(status.labelKey)}
        </button>
      ))}
    </div>
  );
}
