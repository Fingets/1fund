"use client";

import { notFound } from "next/navigation";
import { useTranslations } from "next-intl";
import { PAYMENTS_ENABLED } from "@/constants/features";
import PageHeader from "@/components/ui/page-header";
import { useAdminRefundsData } from "./_hooks/use-admin-refunds-data";
import { RefundsFilters, RefundsTable } from "./_components";

export default function AdminRefundsPage() {
  // Money movement is disabled for the no-payment launch — this page hosts
  // the refund-completion action, so it hard-404s.
  if (!PAYMENTS_ENABLED) {
    notFound();
  }

  const t = useTranslations("adminRefunds");
  const {
    rows,
    totalCount,
    page,
    setPage,
    statusFilter,
    setStatusFilter,
    complete,
  } = useAdminRefundsData();

  return (
    <div className="space-y-6">
      <PageHeader title={t("title")} subtitle={t("subtitle")} />
      <RefundsFilters
        statusFilter={statusFilter}
        onStatusFilterChange={setStatusFilter}
      />
      <RefundsTable
        rows={rows}
        totalCount={totalCount}
        page={page}
        onPageChange={setPage}
        onComplete={complete}
      />
    </div>
  );
}
