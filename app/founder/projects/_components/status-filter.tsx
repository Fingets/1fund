/**
 * Campaign Status Filter Component
 * Filter buttons for campaign status
 */

"use client";

interface StatusFilterProps {
  selectedStatus: string;
  onStatusChange: (status: string) => void;
}

export function StatusFilter({
  selectedStatus,
  onStatusChange,
}: StatusFilterProps) {
  const statuses = [
    { value: "all", label: "All" },
    { value: "active", label: "Active" },
    { value: "successful", label: "Successful" },
    { value: "ended", label: "Ended" },
    { value: "draft", label: "Draft" },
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
              : "bg-[var(--surface)] border border-[var(--border)] hover:bg-[var(--background)]"
          }`}
        >
          {status.label}
        </button>
      ))}
    </div>
  );
}
