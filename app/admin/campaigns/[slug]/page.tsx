"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useTranslations } from "next-intl";
import PageHeader from "@/components/ui/page-header";
import { useAdminCampaignDetail } from "./_hooks/use-admin-campaign-detail";
import {
  CampaignSummary,
  ModerationPanel,
  OwnerCard,
  TelegramChannelCard,
  UpdatesModerationList,
} from "./_components";

export default function AdminCampaignDetailPage() {
  const params = useParams<{ slug: string }>();
  const slug = params?.slug ?? "";
  const t = useTranslations("adminCampaigns");
  const {
    data,
    loading,
    error,
    notFound,
    refresh,
    applyStatus,
    applyTelegramLink,
    removeUpdate,
  } = useAdminCampaignDetail(slug);

  return (
    <div className="space-y-6">
      <Link
        href="/admin/campaigns"
        className="inline-flex items-center gap-2 text-sm text-muted transition-colors hover:text-foreground"
      >
        ← {t("detail.back")}
      </Link>
      {loading && !data && (
        <div className="space-y-4">
          <div className="h-8 w-64 animate-pulse rounded-lg bg-[var(--foreground)]/5" />
          <div className="h-64 animate-pulse rounded-2xl bg-[var(--foreground)]/5" />
        </div>
      )}
      {/* A failed load is not a missing campaign — offer a retry in place
          instead of a toast over an empty page. */}
      {!loading && error && (
        <div className="rounded-2xl border border-border bg-surface p-8 text-center">
          <h2 className="text-lg font-semibold text-foreground">
            {t("detail.loadError.title")}
          </h2>
          <p className="mt-2 text-sm text-muted">
            {t("detail.loadError.description")}
          </p>
          <button
            type="button"
            onClick={refresh}
            className="mt-4 rounded-lg border border-[var(--foreground)] bg-[var(--foreground)] px-5 py-2 text-sm text-[var(--background)] transition-opacity hover:opacity-90"
          >
            {t("detail.loadError.retry")}
          </button>
        </div>
      )}
      {!loading && notFound && (
        <div className="rounded-2xl border border-border bg-surface p-8 text-center">
          <h2 className="text-lg font-semibold text-foreground">
            {t("detail.notFoundState.title")}
          </h2>
          <p className="mt-2 text-sm text-muted">
            {t("detail.notFoundState.description")}
          </p>
        </div>
      )}
      {data && (
        <>
          <PageHeader title={data.name} subtitle={data.slug} />
          <div className="grid gap-6 lg:grid-cols-3">
            <div className="space-y-6 lg:col-span-2">
              <CampaignSummary campaign={data} />
              <UpdatesModerationList
                updates={data.updates}
                onDelete={removeUpdate}
              />
            </div>
            <div className="space-y-6">
              <OwnerCard owner={data.owner} kycStatus={data.kycStatus} />
              <ModerationPanel
                status={data.status}
                name={data.name}
                ownerVerified={data.owner?.identityVerified ?? false}
                telegramLink={data.telegramLink}
                onApply={applyStatus}
              />
              <TelegramChannelCard
                telegramLink={data.telegramLink}
                onApply={applyTelegramLink}
              />
            </div>
          </div>
        </>
      )}
    </div>
  );
}
