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
    <div className="rounded-2xl border border-border bg-[var(--surface)] p-6 shadow-sm">
      <div className="flex items-center justify-between">
        {CREATE_PROJECT_STEPS.map((step, index) => (
          <div key={step.number} className="flex items-center flex-1">
            <div className="flex items-center gap-3">
              <div
                className={`flex h-10 w-10 items-center justify-center rounded-full border-2 transition-colors ${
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
              <div className="hidden md:block">
                <div className="text-sm font-medium text-foreground">
                  {t(step.titleKey)}
                </div>
              </div>
            </div>
            {index < CREATE_PROJECT_STEPS.length - 1 && (
              <div
                className={`h-0.5 flex-1 mx-4 transition-colors ${
                  currentStep > step.number
                    ? "bg-[var(--accent)]"
                    : "bg-[var(--border)]"
                }`}
              />
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
