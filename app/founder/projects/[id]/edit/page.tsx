/**
 * Edit Project Page
 *
 * Orchestration-only: resolves the campaign by slug (scoped to the logged-in
 * owner), and renders the edit form once its data is loaded. An unresolved slug
 * (not the founder's campaign, or no longer exists) shows the not-found state.
 *
 * Architecture:
 * - Data: _hooks/use-edit-project-data.ts
 * - Form state + submit: _hooks/use-edit-project-form.ts
 * - UI: _components/edit-project-form.tsx
 */

"use client";

import { useParams } from "next/navigation";
import Link from "next/link";
import { useTranslations } from "next-intl";
import LoadingState from "@/components/ui/loading-state";
import LoadErrorState from "@/components/ui/load-error-state";
import { EditProjectForm } from "./_components";
import { useEditProjectData } from "./_hooks/use-edit-project-data";

export default function EditProjectPage() {
  const t = useTranslations("founderProjects.edit");
  const params = useParams();
  const slug = params?.id as string;
  const { initial, loading, error } = useEditProjectData(slug);

  if (loading) {
    return <LoadingState />;
  }

  // A failed load is not a missing campaign — don't tell the founder their
  // campaign doesn't exist during an outage.
  if (error) {
    return <LoadErrorState />;
  }

  if (!initial) {
    return (
      <div className="text-center py-12">
        <h2 className="text-2xl font-bold text-foreground mb-4">
          {t("notFound.title")}
        </h2>
        <Link href="/founder/projects" className="text-accent hover:underline">
          {t("notFound.back")}
        </Link>
      </div>
    );
  }

  return <EditProjectForm slug={slug} initial={initial} />;
}
