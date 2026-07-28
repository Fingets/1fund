/**
 * Admin Pledges Explorer Page
 * Composition only: header (with CSV export) → filters → server-paginated
 * table → detail drawer. Data/state lives in use-admin-pledges-data; the
 * export hook re-queries the current filter set in chunks.
 */

"use client";

import { useState } from "react";
import { notFound } from "next/navigation";
import { useTranslations } from "next-intl";
import { PAYMENTS_ENABLED } from "@/constants/features";
import PageHeader from "@/components/ui/page-header";
import ActionButton from "@/components/ui/action-button";
import LoadingState from "@/components/ui/loading-state";
import {
  PledgeDetailDrawer,
  PledgesFilters,
  PledgesTable,
} from "./_components";
import { useAdminPledgesData } from "./_hooks/use-admin-pledges-data";
import { usePledgesExport } from "./_hooks/use-pledges-export";
import type { AdminPledgeRow } from "./_types/admin-pledges.types";

export default function AdminPledgesPage() {
  // Money movement is disabled for the no-payment launch — this page hosts
  // the refund-initiation and fulfillment actions, so it hard-404s.
  if (!PAYMENTS_ENABLED) {
    notFound();
  }

  const t = useTranslations("adminPledges");
  const {
    rows,
    totalCount,
    page,
    setPage,
    filters,
    setFilters,
    loading,
    refresh,
  } = useAdminPledgesData();
  const { exportPledges, exporting } = usePledgesExport(filters);
  const [selected, setSelected] = useState<AdminPledgeRow | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);

  return (
    <div className="space-y-6">
      <PageHeader
        title={t("title")}
        subtitle={t("subtitle")}
        right={
          <ActionButton
            label={t("export")}
            variant="outline"
            icon="download"
            onClick={exportPledges}
            disabled={exporting}
          />
        }
      />
      <PledgesFilters filters={filters} onFiltersChange={setFilters} />
      {loading ? (
        <LoadingState className="py-16" />
      ) : (
        <PledgesTable
          rows={rows}
          totalCount={totalCount}
          page={page}
          onPageChange={setPage}
          onRefresh={refresh}
          onSelectPledge={(pledge) => {
            setSelected(pledge);
            setDrawerOpen(true);
          }}
        />
      )}
      {selected && (
        <PledgeDetailDrawer
          key={selected.id}
          pledge={selected}
          open={drawerOpen}
          onOpenChange={setDrawerOpen}
          onClosed={() => setSelected(null)}
          onRefresh={refresh}
        />
      )}
    </div>
  );
}
