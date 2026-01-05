/**
 * Step Navigation Component
 * Navigation buttons for multi-step form
 */

"use client";

import ActionButton from "@/components/ui/action-button";

interface StepNavigationProps {
  currentStep: number;
  loading: boolean;
  onPrevious: () => void;
  onNext?: () => void;
  onSubmit?: () => void;
}

export function StepNavigation({
  currentStep,
  loading,
  onPrevious,
  onNext,
  onSubmit,
}: StepNavigationProps) {
  const isLastStep = currentStep === 5;

  return (
    <div className="flex items-center justify-between mt-8 pt-6 border-t border-[var(--border)]">
      <button
        type="button"
        onClick={onPrevious}
        disabled={currentStep === 1}
        className="px-6 py-2.5 rounded-xl border border-[var(--border)] hover:bg-[var(--background)] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
      >
        Previous
      </button>

      {!isLastStep && onNext ? (
        <button
          type="button"
          onClick={onNext}
          className="px-6 py-2.5 rounded-xl bg-[var(--accent)] text-[var(--accent-contrast)] hover:opacity-90 transition-opacity"
        >
          Next
        </button>
      ) : (
        onSubmit && (
          <ActionButton
            onClick={onSubmit}
            label="Create Project"
            disabled={loading}
          />
        )
      )}
    </div>
  );
}
