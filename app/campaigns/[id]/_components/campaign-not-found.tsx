/**
 * Campaign Not Found
 *
 * Body of the /campaigns/[slug] 404 (rendered by ../not-found.tsx when the
 * page calls notFound()): the same public chrome as a live campaign, a short
 * explanation, and a way back to the catalogue.
 */

"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { PublicChrome } from "./public-campaign-view";

export function CampaignNotFound() {
  const t = useTranslations("publicCampaign");
  return (
    <PublicChrome>
      <div className="mx-auto max-w-md rounded-2xl border border-border bg-[var(--surface)] p-8 text-center">
        <h1 className="mb-2 text-xl font-bold text-foreground">
          {t("notFound.title")}
        </h1>
        <p className="mb-6 text-sm text-muted">{t("notFound.description")}</p>
        <Link
          href="/campaigns"
          className="inline-block rounded-lg border border-[var(--foreground)] bg-[var(--foreground)] px-6 py-3 text-sm text-[var(--background)] hover:opacity-90 transition-opacity"
        >
          {t("notFound.browse")}
        </Link>
      </div>
    </PublicChrome>
  );
}
