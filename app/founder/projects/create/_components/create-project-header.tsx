/**
 * Create Project Page Header Component
 */

"use client";

import { useTranslations } from "next-intl";

export function CreateProjectHeader() {
  const t = useTranslations("founderProjects.create.header");

  return (
    <div className="space-y-2">
      <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold text-foreground leading-tight">
        {t("title")}
      </h1>
      <p className="text-base md:text-lg text-muted max-w-3xl leading-relaxed">
        {t("subtitle")}
      </p>
    </div>
  );
}
