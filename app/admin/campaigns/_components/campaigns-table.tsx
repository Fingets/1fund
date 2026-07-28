/**
 * Campaigns Table Component
 * Server-paginated DataTable (one page of 50) with a per-row menu offering the
 * legal moderation transitions for the row's status: approve / send back
 * (submitted), take down (active), reinstate (cancelled). Writes go through
 * the admin_set_campaign_status RPC via services/admin-campaigns-service.
 */

"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import DataTable, { type ColumnDef } from "@/components/ui/data-table";
import DataEmpty from "@/components/ui/data-empty";
import ConfirmationModal from "@/components/ui/confirmation-modal";
import { cn } from "@/utils/class-names";
import { formatCurrency, formatDate, formatPercentage } from "@/utils/format";
import {
  setCampaignStatus,
  type ModerationStatus,
} from "@/services/admin-campaigns-service";
import { ReasonModal } from "../[slug]/_components";
import {
  CAMPAIGNS_PAGE_SIZE,
  STATUS_LABEL_KEYS,
  STATUS_PILL_CLASSES,
  type AdminCampaignRow,
} from "../_types/admin-campaigns.types";

interface CampaignsTableProps {
  rows: AdminCampaignRow[];
  totalCount: number;
  page: number;
  onPageChange: (page: number) => void;
  onRefresh: () => void;
}

type ConfirmAction = "approve" | "reinstate";
type ReasonAction = "sendBack" | "takedown";

/** Toast key per action, matched to the RPC's target status. */
const ACTIONS: Record<
  ConfirmAction | ReasonAction,
  { newStatus: ModerationStatus; toastKey: string }
> = {
  approve: { newStatus: "active", toastKey: "approved" },
  reinstate: { newStatus: "active", toastKey: "reinstated" },
  sendBack: { newStatus: "draft", toastKey: "sentBack" },
  takedown: { newStatus: "cancelled", toastKey: "takenDown" },
};

export function CampaignsTable({
  rows,
  totalCount,
  page,
  onPageChange,
  onRefresh,
}: CampaignsTableProps) {
  const t = useTranslations("adminCampaigns");
  const router = useRouter();
  const [confirmTarget, setConfirmTarget] = useState<{
    row: AdminCampaignRow;
    action: ConfirmAction;
  } | null>(null);
  const [reasonTarget, setReasonTarget] = useState<{
    row: AdminCampaignRow;
    action: ReasonAction;
  } | null>(null);
  const [working, setWorking] = useState(false);

  const columns = useMemo<ColumnDef<AdminCampaignRow, unknown>[]>(
    () => [
      {
        id: "campaign",
        header: () => t("table.headers.campaign"),
        enableSorting: false,
        size: 220,
        cell: ({ row }) => (
          <div className="min-w-0">
            <div className="truncate font-medium text-foreground">
              {row.original.name}
            </div>
            <div className="truncate text-xs text-muted">
              {row.original.slug}
            </div>
          </div>
        ),
      },
      {
        id: "owner",
        header: () => t("table.headers.owner"),
        enableSorting: false,
        size: 150,
        cell: ({ row }) => (
          <span className="block truncate text-muted">
            {row.original.ownerName ?? "—"}
          </span>
        ),
      },
      {
        id: "status",
        header: () => t("table.headers.status"),
        enableSorting: false,
        size: 130,
        cell: ({ row }) => (
          <span
            className={cn(
              "inline-flex rounded-full border px-3 py-1 text-xs font-medium",
              STATUS_PILL_CLASSES[row.original.status],
            )}
          >
            {STATUS_LABEL_KEYS[row.original.status]
              ? t(`statusLabels.${STATUS_LABEL_KEYS[row.original.status]}`)
              : row.original.status}
          </span>
        ),
      },
      {
        id: "category",
        header: () => t("table.headers.category"),
        enableSorting: false,
        size: 120,
        cell: ({ row }) => (
          <span className="text-muted">{row.original.category ?? "—"}</span>
        ),
      },
      {
        id: "raised",
        header: () => t("table.headers.raised"),
        enableSorting: false,
        size: 160,
        cell: ({ row }) => (
          <div>
            <div className="font-medium text-foreground">
              {formatCurrency(row.original.fundsRaised)}
            </div>
            <div className="text-xs text-muted">
              {formatPercentage(row.original.progress)}
            </div>
          </div>
        ),
      },
      {
        id: "goal",
        header: () => t("table.headers.goal"),
        enableSorting: false,
        size: 140,
        cell: ({ row }) => (
          <span className="text-muted">
            {formatCurrency(row.original.fundingGoal)}
          </span>
        ),
      },
      {
        id: "deadline",
        header: () => t("table.headers.deadline"),
        enableSorting: false,
        size: 130,
        cell: ({ row }) => (
          <span className="text-muted">
            {formatDate(row.original.deadline)}
          </span>
        ),
      },
      {
        id: "created",
        header: () => t("table.headers.created"),
        enableSorting: false,
        size: 130,
        cell: ({ row }) => (
          <span className="text-muted">
            {formatDate(row.original.createdAt)}
          </span>
        ),
      },
    ],
    [t],
  );

  const runAction = async (
    row: AdminCampaignRow,
    action: ConfirmAction | ReasonAction,
    reason?: string,
  ) => {
    setWorking(true);
    try {
      await setCampaignStatus(row.id, ACTIONS[action].newStatus, reason);
      toast.success(t(`toasts.${ACTIONS[action].toastKey}`));
      setConfirmTarget(null);
      setReasonTarget(null);
      onRefresh();
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setWorking(false);
    }
  };

  if (rows.length === 0) {
    return <DataEmpty title={t("table.empty")} icon="folder" />;
  }

  const confirmKey =
    confirmTarget?.action === "approve" ? "confirmApprove" : "confirmReinstate";
  const reasonKey =
    reasonTarget?.action === "sendBack" ? "reasonSendBack" : "reasonTakedown";

  return (
    <>
      <DataTable
        columns={columns}
        data={rows}
        pageSize={CAMPAIGNS_PAGE_SIZE}
        manualPagination
        pageIndex={page}
        pageCount={Math.max(1, Math.ceil(totalCount / CAMPAIGNS_PAGE_SIZE))}
        totalRows={totalCount}
        onPageIndexChange={onPageChange}
        rowMenu={(campaign) => {
          const items: {
            label: string;
            onSelect: () => void;
            tone?: "danger";
          }[] = [
            {
              label: t("actions.open"),
              onSelect: () => router.push(`/admin/campaigns/${campaign.slug}`),
            },
            {
              label: t("actions.viewPublic"),
              onSelect: () =>
                window.open(`/campaigns/${campaign.slug}`, "_blank"),
            },
          ];
          if (campaign.status === "submitted") {
            items.push(
              {
                label: t("actions.approve"),
                onSelect: () =>
                  setConfirmTarget({ row: campaign, action: "approve" }),
              },
              {
                label: t("actions.sendBack"),
                onSelect: () =>
                  setReasonTarget({ row: campaign, action: "sendBack" }),
              },
            );
          } else if (campaign.status === "active") {
            items.push({
              label: t("actions.takedown"),
              tone: "danger" as const,
              onSelect: () =>
                setReasonTarget({ row: campaign, action: "takedown" }),
            });
          } else if (campaign.status === "cancelled") {
            items.push({
              label: t("actions.reinstate"),
              onSelect: () =>
                setConfirmTarget({ row: campaign, action: "reinstate" }),
            });
          }
          return items;
        }}
      />
      {confirmTarget && (
        <ConfirmationModal
          open
          title={t(`${confirmKey}.title`)}
          description={t(`${confirmKey}.body`, {
            name: confirmTarget.row.name,
          })}
          confirmText={t(`${confirmKey}.confirm`)}
          cancelText={t(`${confirmKey}.cancel`)}
          loading={working}
          onConfirm={() => runAction(confirmTarget.row, confirmTarget.action)}
          onCancel={() => setConfirmTarget(null)}
          iconName="check"
        />
      )}
      {reasonTarget && (
        <ReasonModal
          open
          title={t(`${reasonKey}.title`)}
          label={t(`${reasonKey}.label`)}
          placeholder={t(`${reasonKey}.placeholder`)}
          validationMessage={t(`${reasonKey}.validation`)}
          confirmText={t(`${reasonKey}.confirm`)}
          cancelText={t(`${reasonKey}.cancel`)}
          loading={working}
          onConfirm={(reason) =>
            runAction(reasonTarget.row, reasonTarget.action, reason)
          }
          onCancel={() => setReasonTarget(null)}
        />
      )}
    </>
  );
}
