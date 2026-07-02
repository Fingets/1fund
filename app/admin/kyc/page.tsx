"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import PageHeader from "@/components/ui/page-header";
import ConfirmationModal from "@/components/ui/confirmation-modal";
import { useKycQueueData, toErrorMessage } from "./_hooks/use-kyc-queue-data";
import {
  KycStatusTabs,
  KycQueueTable,
  KycReviewDrawer,
  RejectReasonModal,
} from "./_components";
import type { KycQueueRow } from "./_types/admin-kyc.types";

export default function AdminKycPage() {
  const t = useTranslations("adminKyc");
  const {
    rows,
    totalCount,
    tabCounts,
    tab,
    setTab,
    page,
    setPage,
    loading,
    applyDecision,
  } = useKycQueueData();

  const [selected, setSelected] = useState<KycQueueRow | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [approveTarget, setApproveTarget] = useState<KycQueueRow | null>(null);
  const [rejectTarget, setRejectTarget] = useState<KycQueueRow | null>(null);
  const [approving, setApproving] = useState(false);

  const openReview = (row: KycQueueRow) => {
    setSelected(row);
    setDrawerOpen(true);
  };

  const confirmApprove = async () => {
    if (!approveTarget) return;
    setApproving(true);
    try {
      await applyDecision(approveTarget.profile_id, "verified");
      toast.success(t("toasts.approvedToast"));
      setApproveTarget(null);
      setDrawerOpen(false);
    } catch (e) {
      toast.error(toErrorMessage(e));
    } finally {
      setApproving(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader title={t("title")} subtitle={t("subtitle")} />
      <KycStatusTabs tab={tab} counts={tabCounts} onTabChange={setTab} />
      <KycQueueTable
        rows={rows}
        tab={tab}
        loading={loading}
        page={page}
        totalCount={totalCount}
        onPageChange={setPage}
        onReview={openReview}
        onApprove={setApproveTarget}
        onReject={setRejectTarget}
      />
      <KycReviewDrawer
        row={selected}
        open={drawerOpen}
        onOpenChange={setDrawerOpen}
        onApprove={setApproveTarget}
        onReject={setRejectTarget}
      />
      <ConfirmationModal
        open={approveTarget !== null}
        title={t("approveConfirm.title")}
        description={
          approveTarget
            ? t("approveConfirm.body", {
                name: approveTarget.profiles?.name ?? "—",
              })
            : undefined
        }
        confirmText={t("approveConfirm.confirm")}
        cancelText={t("approveConfirm.cancel")}
        onConfirm={confirmApprove}
        onCancel={() => setApproveTarget(null)}
        loading={approving}
        iconName="check"
      />
      <RejectReasonModal
        open={rejectTarget !== null}
        onOpenChange={(open) => {
          if (!open) setRejectTarget(null);
        }}
        onConfirm={async (reason) => {
          if (!rejectTarget) return;
          await applyDecision(rejectTarget.profile_id, "rejected", reason);
          setDrawerOpen(false);
        }}
      />
    </div>
  );
}
