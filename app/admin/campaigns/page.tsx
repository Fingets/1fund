"use client";

import { useTranslations } from "next-intl";
import PageHeader from "@/components/ui/page-header";
import { cn } from "@/utils/class-names";
import { useAdminCampaignsData } from "./_hooks/use-admin-campaigns-data";
import { CampaignsFilters, CampaignsTable } from "./_components";
import { CAMPAIGN_VIEWS } from "./_types/admin-campaigns.types";

export default function AdminCampaignsPage() {
  const t = useTranslations("adminCampaigns");
  const {
    rows,
    totalCount,
    queueCount,
    page,
    setPage,
    view,
    setView,
    filters,
    setFilters,
    refresh,
  } = useAdminCampaignsData();

  return (
    <div className="space-y-6">
      <PageHeader title={t("title")} subtitle={t("subtitle")} />
      <div className="flex items-center gap-4 border-b border-border">
        {CAMPAIGN_VIEWS.map((value) => {
          const active = view === value;
          return (
            <button
              key={value}
              onClick={() => setView(value)}
              className={cn(
                "flex items-center gap-2 px-4 py-2 text-sm font-medium transition-colors",
                active
                  ? "border-b-2 border-[var(--accent)] text-accent"
                  : "text-foreground/60 hover:text-foreground",
              )}
            >
              {t(`tabs.${value}`)}
              {value === "queue" && (
                <span
                  className={cn(
                    "rounded-full px-2 py-0.5 text-xs tabular-nums",
                    active
                      ? "bg-[var(--accent)]/10 text-accent"
                      : "bg-[var(--foreground)]/5 text-foreground/60",
                  )}
                >
                  {queueCount}
                </span>
              )}
            </button>
          );
        })}
      </div>
      <CampaignsFilters filters={filters} onFiltersChange={setFilters} />
      <CampaignsTable
        rows={rows}
        totalCount={totalCount}
        page={page}
        onPageChange={setPage}
        onRefresh={refresh}
      />
    </div>
  );
}
