/**
 * Progress Steps Component
 * Displays step indicator for multi-step form
 */

"use client";

import { useTranslations } from "next-intl";
import { Icon } from "@/utils/icon-mapping";
import { CREATE_PROJECT_STEPS } from "../../_constants/project.constants";

interface ProgressStepsProps {
  currentStep: number;
}

export function ProgressSteps({ currentStep }: ProgressStepsProps) {
  const t = useTranslations("founderProjects.create.steps");

  return (
    <div className="rounded-2xl border border-border bg-surface p-3 sm:p-5 shadow-sm">
      <ol className="grid grid-cols-6 gap-2 sm:gap-3">
        {CREATE_PROJECT_STEPS.map((step) => (
          <li
            key={step.number}
            aria-current={currentStep === step.number ? "step" : undefined}
            className="min-w-0"
          >
            <div className="flex flex-col items-center gap-2 text-center">
              <div
                className={`flex h-8 w-8 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-full border-2 transition-colors ${
                  currentStep >= step.number
                    ? "bg-[var(--accent)] border-[var(--accent)] text-[var(--accent-contrast)]"
                    : "border-border text-muted"
                }`}
              >
                {currentStep > step.number ? (
                  <Icon name="check" size={18} />
                ) : (
                  step.number
                )}
              </div>
              <div className="sr-only sm:not-sr-only min-w-0">
                <div className="break-words text-xs font-medium text-foreground">
                  {t(step.titleKey)}
                </div>
              </div>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
