"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { PAYMENTS_ENABLED } from "@/constants/features";
import { formatCurrency, formatDate } from "@/utils/format";
import type { RecentCampaign, RecentPledge } from "../_types/overview.types";

export function RecentActivity({
  pledges,
  campaigns,
}: {
  pledges: RecentPledge[];
  campaigns: RecentCampaign[];
}) {
  const t = useTranslations("adminDashboard.recentActivity");

  return (
    <div
      className={`grid grid-cols-1 gap-4${
        PAYMENTS_ENABLED ? " lg:grid-cols-2" : ""
      }`}
    >
      {/* Latest pledges across the whole platform — flag-gated for the
          no-payment launch */}
      {PAYMENTS_ENABLED && (
        <div className="rounded-2xl border border-border bg-[var(--surface)] p-5 shadow-sm">
          <h3 className="mb-3 text-lg font-bold text-foreground">
            {t("pledgesTitle")}
          </h3>
          {pledges.length === 0 ? (
            <p className="py-6 text-center text-sm text-muted">
              {t("pledgesEmpty")}
            </p>
          ) : (
            <ul className="divide-y divide-[var(--border)]">
              {pledges.map((p) => (
                <li key={p.id} className="flex items-center gap-3 py-3">
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-medium text-foreground">
                      {t("pledgeLine", {
                        backer: p.backerName,
                        amount: formatCurrency(p.amount),
                      })}
                    </div>
                    <Link
                      href={`/campaigns/${p.campaignSlug}`}
                      className="truncate text-xs text-muted hover:underline"
                    >
                      {p.campaignName}
                    </Link>
                  </div>
                  <div className="shrink-0 text-xs text-muted">
                    {formatDate(p.pledgedAt)}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {/* Latest campaigns */}
      <div className="rounded-2xl border border-border bg-[var(--surface)] p-5 shadow-sm">
        <h3 className="mb-3 text-lg font-bold text-foreground">
          {t("campaignsTitle")}
        </h3>
        {campaigns.length === 0 ? (
          <p className="py-6 text-center text-sm text-muted">
            {t("campaignsEmpty")}
          </p>
        ) : (
          <ul className="divide-y divide-[var(--border)]">
            {campaigns.map((c) => (
              <li key={c.id} className="flex items-center gap-3 py-3">
                <div className="min-w-0 flex-1">
                  <Link
                    href={`/campaigns/${c.slug}`}
                    className="block truncate text-sm font-medium text-foreground hover:underline"
                  >
                    {c.name}
                  </Link>
                  <div className="truncate text-xs text-muted">
                    {t("byOwner", { owner: c.ownerName })}
                  </div>
                </div>
                <span className="shrink-0 rounded-full border border-border px-2 py-0.5 text-[10px] uppercase tracking-wide text-muted">
                  {c.status}
                </span>
                <div className="shrink-0 text-xs text-muted">
                  {formatDate(c.createdAt)}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
