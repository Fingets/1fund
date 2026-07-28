"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import PageHeader from "@/components/ui/page-header";
import { useAuditLogData } from "./_hooks/use-audit-log-data";
import { AuditDetailDrawer, AuditFilters, AuditTable } from "./_components";
import type { AuditLogRow } from "./_types/admin-audit.types";

export default function AdminAuditPage() {
  const t = useTranslations("adminAudit");
  const { rows, totalCount, page, setPage, filters, setFilters } =
    useAuditLogData();
  const [selected, setSelected] = useState<AuditLogRow | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);

  return (
    <div className="space-y-6">
      <PageHeader title={t("title")} subtitle={t("subtitle")} />
      <AuditFilters filters={filters} onFiltersChange={setFilters} />
      <AuditTable
        rows={rows}
        totalCount={totalCount}
        page={page}
        onPageChange={setPage}
        onSelect={(row) => {
          setSelected(row);
          setDrawerOpen(true);
        }}
      />
      {selected && (
        <AuditDetailDrawer
          key={selected.id}
          entry={selected}
          open={drawerOpen}
          onOpenChange={setDrawerOpen}
          onClosed={() => setSelected(null)}
        />
      )}
    </div>
  );
}
