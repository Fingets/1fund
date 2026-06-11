/**
 * Public Campaign View
 *
 * Public chrome (1Fund brand + log in / get started) wrapping the shared
 * ProjectDetailView in "public" mode. Reuses the supporter campaign-detail
 * components and mock data hook so there is one detail layout to maintain.
 */

"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { LanguageToggle } from "@/components/ui/language-toggle";
import { ProjectDetailView } from "@/app/supporter/projects/[id]/_components";
import { useProjectData } from "@/app/supporter/projects/_hooks/use-projects-data";

export function PublicCampaignView() {
  const t = useTranslations("publicCampaign");
  const params = useParams();
  const projectId = params?.id as string;
  const project = useProjectData(projectId);

  return (
    <div className="min-h-screen bg-background">
      {/* Public top bar */}
      <header className="sticky top-0 z-50 border-b border-border bg-[var(--surface)]/95 backdrop-blur">
        <div className="mx-auto flex max-w-[80rem] items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
          <Link href="/" className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--accent)] text-[var(--accent-contrast)] font-bold text-lg">
              1
            </div>
            <span className="text-lg font-semibold text-foreground">1Fund</span>
          </Link>
          <div className="flex items-center gap-2 sm:gap-3">
            <LanguageToggle />
            <Link
              href="/login"
              className="hidden sm:inline-flex rounded-xl border border-border px-4 py-2 text-sm font-medium text-foreground hover:bg-background transition-colors"
            >
              {t("login")}
            </Link>
            <Link
              href="/register"
              className="rounded-xl border border-[var(--foreground)] bg-[var(--foreground)] px-4 py-2 text-sm font-medium text-[var(--background)] hover:opacity-90 transition-opacity"
            >
              {t("getStarted")}
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[80rem] px-4 py-8 sm:px-6 lg:px-8">
        {project ? (
          <ProjectDetailView project={project} variant="public" />
        ) : (
          <div className="mx-auto max-w-md rounded-2xl border border-border bg-[var(--surface)] p-8 text-center">
            <h1 className="mb-2 text-xl font-bold text-foreground">
              {t("notFound.title")}
            </h1>
            <p className="mb-6 text-sm text-muted">{t("notFound.description")}</p>
            <Link
              href="/"
              className="inline-block rounded-lg border border-[var(--foreground)] bg-[var(--foreground)] px-6 py-3 text-sm text-[var(--background)] hover:opacity-90 transition-opacity"
            >
              {t("notFound.browse")}
            </Link>
          </div>
        )}
      </main>
    </div>
  );
}
