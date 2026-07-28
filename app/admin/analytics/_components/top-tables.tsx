"use client";

import { useMemo } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import DataTable, { type ColumnDef } from "@/components/ui/data-table";
import { formatCurrency, formatNumber, formatPercentage } from "@/utils/format";
import type {
  TopBackerRow,
  TopCampaignRow,
} from "../_types/admin-analytics.types";

/**
 * Top-10 leaderboards side by side — campaigns by funds raised (linking into
 * the admin campaign detail) and backers by total pledged. Both tables
 * paginate client-side, 5 rows per page.
 */
export function TopTables({
  campaigns,
  backers,
}: {
  campaigns: TopCampaignRow[];
  backers: TopBackerRow[];
}) {
  const t = useTranslations("adminAnalytics.tables");

  const campaignColumns = useMemo<ColumnDef<TopCampaignRow, unknown>[]>(
    () => [
      {
        id: "campaign",
        header: () => t("headers.campaign"),
        enableSorting: false,
        size: 200,
        cell: ({ row }) => (
          <Link
            href={`/admin/campaigns/${row.original.slug}`}
            className="block truncate font-medium hover:underline"
            title={row.original.name}
          >
            {row.original.name}
          </Link>
        ),
      },
      {
        accessorKey: "status",
        header: () => t("headers.status"),
        size: 100,
      },
      {
        accessorKey: "funds_raised",
        header: () => t("headers.raised"),
        size: 150,
        cell: ({ row }) => (
          <span className="whitespace-nowrap">
            {formatCurrency(row.original.funds_raised)}
          </span>
        ),
      },
      {
        accessorKey: "backers_count",
        header: () => t("headers.backers"),
        size: 90,
        cell: ({ row }) => formatNumber(row.original.backers_count),
      },
      {
        accessorKey: "progress",
        header: () => t("headers.progress"),
        size: 100,
        cell: ({ row }) => formatPercentage(row.original.progress),
      },
    ],
    [t],
  );

  const backerColumns = useMemo<ColumnDef<TopBackerRow, unknown>[]>(
    () => [
      {
        accessorKey: "name",
        header: () => t("headers.backer"),
        size: 200,
        cell: ({ row }) => (
          <span
            className="block truncate font-medium"
            title={row.original.name}
          >
            {row.original.name}
          </span>
        ),
      },
      {
        accessorKey: "total_pledged",
        header: () => t("headers.total"),
        size: 150,
        cell: ({ row }) => (
          <span className="whitespace-nowrap">
            {formatCurrency(row.original.total_pledged)}
          </span>
        ),
      },
      {
        accessorKey: "pledge_count",
        header: () => t("headers.pledges"),
        size: 90,
        cell: ({ row }) => formatNumber(row.original.pledge_count),
      },
    ],
    [t],
  );

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      <section className="space-y-3">
        <h3 className="text-lg font-bold text-foreground">
          {t("campaignsTitle")}
        </h3>
        <DataTable columns={campaignColumns} data={campaigns} pageSize={5} />
      </section>
      <section className="space-y-3">
        <h3 className="text-lg font-bold text-foreground">
          {t("backersTitle")}
        </h3>
        <DataTable columns={backerColumns} data={backers} pageSize={5} />
      </section>
    </div>
  );
}
