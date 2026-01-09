/**
 * Funding Type Filter Component
 * Filter buttons for project funding type
 */

"use client";

interface FundingTypeFilterProps {
  selectedFundingType: string;
  onFundingTypeChange: (fundingType: string) => void;
}

export function StatusFilter({
  selectedFundingType,
  onFundingTypeChange,
}: FundingTypeFilterProps) {
  const fundingTypes = [
    { value: "all", label: "All Projects" },
    { value: "equity", label: "Equity" },
    { value: "crowdfunding", label: "Crowdfunding" },
    { value: "reward-based", label: "Reward-based" },
  ];

  return (
    <div className="flex items-center gap-3">
      {fundingTypes.map((type) => (
        <button
          key={type.value}
          onClick={() => onFundingTypeChange(type.value)}
          className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
            selectedFundingType === type.value
              ? "bg-[var(--accent)] text-[var(--accent-contrast)]"
              : "bg-[var(--surface)] border border-[var(--border)] hover:bg-[var(--background)]"
          }`}
        >
          {type.label}
        </button>
      ))}
    </div>
  );
}
