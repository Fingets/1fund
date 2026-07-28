/**
 * Campaign Summary Component
 * Read-only moderation context: status, money figures, deadline, category,
 * tags, both description blocks, and a compact reward-tier list.
 */

"use client";

import { useTranslations } from "next-intl";
import { cn } from "@/utils/class-names";
import { formatCurrency, formatDate, formatPercentage } from "@/utils/format";
import {
  STATUS_LABEL_KEYS,
  STATUS_PILL_CLASSES,
  type AdminCampaignDetail,
} from "../../_types/admin-campaigns.types";

type Props = {
  campaign: AdminCampaignDetail;
};

export function CampaignSummary({ campaign }: Props) {
  const t = useTranslations("adminCampaigns");

  const stats: { label: string; value: React.ReactNode }[] = [
    { label: t("detail.goal"), value: formatCurrency(campaign.fundingGoal) },
    {
      label: t("detail.raised"),
      value: (
        <>
          {formatCurrency(campaign.fundsRaised)}
          <span className="ml-2 text-xs text-muted">
            {formatPercentage(campaign.progress)}
          </span>
        </>
      ),
    },
    { label: t("detail.backers"), value: campaign.backersCount },
    {
      label: t("detail.deadline"),
      value: (
        <>
          {formatDate(campaign.deadline)}
          <span className="ml-2 text-xs text-muted">
            {t("detail.daysLeft", { count: campaign.daysLeft })}
          </span>
        </>
      ),
    },
    // Category is data — shown raw, never translated.
    { label: t("detail.category"), value: campaign.category ?? "—" },
    { label: t("detail.created"), value: formatDate(campaign.createdAt) },
  ];

  return (
    <section className="space-y-6 rounded-2xl border border-border bg-surface p-6">
      <span
        className={cn(
          "inline-flex rounded-full border px-3 py-1 text-xs font-medium",
          STATUS_PILL_CLASSES[campaign.status],
        )}
      >
        {STATUS_LABEL_KEYS[campaign.status]
          ? t(`statusLabels.${STATUS_LABEL_KEYS[campaign.status]}`)
          : campaign.status}
      </span>

      <dl className="grid grid-cols-2 gap-x-4 gap-y-5 sm:grid-cols-3">
        {stats.map((stat) => (
          <div key={stat.label}>
            <dt className="text-xs uppercase tracking-wide text-muted">
              {stat.label}
            </dt>
            <dd className="mt-1 text-sm font-medium text-foreground">
              {stat.value}
            </dd>
          </div>
        ))}
      </dl>

      {campaign.tags.length > 0 && (
        <div>
          <div className="text-xs uppercase tracking-wide text-muted">
            {t("detail.tags")}
          </div>
          <div className="mt-2 flex flex-wrap gap-2">
            {campaign.tags.map((tag) => (
              <span
                key={tag}
                className="rounded-full border border-border bg-background px-3 py-1 text-xs text-foreground/70"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>
      )}

      <div>
        <div className="text-xs uppercase tracking-wide text-muted">
          {t("detail.shortDescription")}
        </div>
        <p className="mt-1 text-sm text-foreground/80">
          {campaign.shortDescription}
        </p>
      </div>

      {campaign.fullDescription && (
        <div>
          <div className="text-xs uppercase tracking-wide text-muted">
            {t("detail.fullDescription")}
          </div>
          <p className="mt-1 whitespace-pre-line text-sm text-foreground/80">
            {campaign.fullDescription}
          </p>
        </div>
      )}

      <div>
        <div className="text-xs uppercase tracking-wide text-muted">
          {t("detail.tiers")}
        </div>
        <ul className="mt-2 space-y-2">
          {campaign.rewardTiers.map((tier) => (
            <li
              key={tier.id}
              className="flex items-center justify-between gap-3 rounded-xl border border-border px-3 py-2 text-sm"
            >
              <span className="truncate font-medium text-foreground">
                {tier.name}
              </span>
              <span className="flex shrink-0 items-center gap-3 text-muted">
                {formatCurrency(tier.amountUzs)}
                {tier.quantityLimit !== null && (
                  <span className="text-xs">
                    {t("detail.tierSlots", {
                      taken: tier.slotsTaken,
                      total: tier.quantityLimit,
                    })}
                  </span>
                )}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
