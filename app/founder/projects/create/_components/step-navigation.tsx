/**
 * Step Navigation Component
 * Navigation buttons for multi-step form
 */

"use client";

import { useTranslations } from "next-intl";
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
  const t = useTranslations("founderProjects.create.navigation");
  const isLastStep = currentStep === 6;

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 mt-8 pt-6 border-t border-border">
      <button
        type="button"
        onClick={onPrevious}
        disabled={currentStep === 1}
        className="px-4 sm:px-6 py-2.5 rounded-xl border border-border hover:bg-background transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {t("previous")}
      </button>

      {!isLastStep && onNext ? (
        <button
          type="button"
          onClick={onNext}
          className="px-4 sm:px-6 py-2.5 rounded-xl bg-[var(--accent)] text-[var(--accent-contrast)] hover:opacity-90 transition-opacity"
        >
          {t("next")}
        </button>
      ) : (
        onSubmit && (
          <ActionButton
            onClick={onSubmit}
            label={t("submit")}
            disabled={loading}
          />
        )
      )}
    </div>
  );
}
