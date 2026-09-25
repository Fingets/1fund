"use client";
import { useState } from "react";
import { useTranslations } from "next-intl";
import PageHeader from "@/components/ui/page-header";
import LoadErrorState from "@/components/ui/load-error-state";
import { useKycQueueData } from "./_hooks/use-kyc-queue-data";
import { KycStatusTabs, KycQueueTable, KycReviewDrawer } from "./_components";
import type { KycQueueRow } from "./_types/admin-kyc.types";

export default function AdminKycPage() {
  const t = useTranslations("adminKyc");
  const queue = useKycQueueData();
  const [selected, setSelected] = useState<KycQueueRow | null>(null);
  return (
    <div className="space-y-6">
      <PageHeader title={t("title")} subtitle={t("subtitle")} />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <KycStatusTabs
          tab={queue.tab}
          counts={queue.tabCounts}
          onTabChange={queue.setTab}
        />
        <button
          type="button"
          className="rounded-lg border border-border px-4 py-2 text-sm"
          disabled={queue.loading}
          onClick={queue.refresh}
        >
          {t("review.refresh")}
        </button>
      </div>
      {queue.error ? (
        <LoadErrorState onRetry={queue.refresh} />
      ) : (
        <KycQueueTable
          rows={queue.rows}
          tab={queue.tab}
          loading={queue.loading}
          page={queue.page}
          totalCount={queue.totalCount}
          onPageChange={queue.setPage}
          onReview={setSelected}
        />
      )}
      {selected && (
        <KycReviewDrawer
          key={selected.id + selected.status}
          row={selected}
          onClose={() => setSelected(null)}
          onDecision={() => {
            setSelected(null);
            queue.refresh();
          }}
        />
      )}
    </div>
  );
}
