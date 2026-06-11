/**
 * Project Not Found Component
 * Displayed when project is not found
 */

"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";

export function ProjectNotFound() {
  const t = useTranslations("supporterProjectDetail.notFound");

  return (
    <div className="text-center py-12">
      <h2 className="text-2xl font-bold text-foreground mb-4">{t("title")}</h2>
      <Link href="/supporter/projects" className="text-accent hover:underline">
        {t("backToProjects")}
      </Link>
    </div>
  );
}
