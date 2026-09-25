/**
 * Campaigns Table Component
 * Server-paginated DataTable (one page of 50) with a per-row menu offering the
 * legal moderation transitions. Approval/reinstatement opens campaign detail
 * to review verification and collect Telegram details. Other writes go through
 * the admin_set_campaign_status RPC via services/admin-campaigns-service.
 */

"use client";

import { IDENTITY_VERIFICATION_ENABLED } from "@/constants/features";
import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import DataTable, {
  type ColumnDef,
  type RowMenuItem,
} from "@/components/ui/data-table";
import DataEmpty from "@/components/ui/data-empty";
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

type ReasonAction = "sendBack" | "takedown";

/** Toast key per action, matched to the RPC's target status. */
const ACTIONS: Record<
  ReasonAction,
  { newStatus: ModerationStatus; toastKey: string }
> = {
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
            <Link
              href={`/admin/campaigns/${row.original.slug}`}
              className="block break-words font-medium text-foreground hover:text-accent"
            >
              {row.original.name}
            </Link>
            <div className="truncate text-xs text-muted">
              {row.original.ownerName ?? "—"}
            </div>
            {IDENTITY_VERIFICATION_ENABLED &&
              !row.original.ownerVerified &&
              (row.original.status === "submitted" ||
                row.original.status === "cancelled") && (
                <span className="block text-xs text-amber-700">
                  {t("verification.requiredLabel")}
                </span>
              )}
          </div>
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
              "inline-flex max-w-full rounded-full border px-2 py-1 text-xs font-medium",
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
    ],
    [t],
  );

  const runAction = async (
    row: AdminCampaignRow,
    action: ReasonAction,
    reason?: string,
  ) => {
    setWorking(true);
    try {
      await setCampaignStatus(row.id, ACTIONS[action].newStatus, reason);
      toast.success(t(`toasts.${ACTIONS[action].toastKey}`));
      setReasonTarget(null);
      onRefresh();
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setWorking(false);
    }
  };

  if (rows.length === 0) {
    return <DataEmpty title={t("table.empty")} icon="products" />;
  }

  const reasonKey =
    reasonTarget?.action === "sendBack" ? "reasonSendBack" : "reasonTakedown";

  return (
    <>
      <DataTable
        compact
        columnClassNames={{
          status: "w-28 sm:w-36",
          raised: "hidden xl:table-cell xl:w-44",
          deadline: "hidden lg:table-cell lg:w-32",
        }}
        columns={columns}
        data={rows}
        pageSize={CAMPAIGNS_PAGE_SIZE}
        manualPagination
        pageIndex={page}
        pageCount={Math.max(1, Math.ceil(totalCount / CAMPAIGNS_PAGE_SIZE))}
        totalRows={totalCount}
        onPageIndexChange={onPageChange}
        rowMenu={(campaign) => {
          const openDetails = () =>
            router.push(`/admin/campaigns/${campaign.slug}`);
          const items: RowMenuItem[] = [
            {
              label: t("actions.open"),
              iconName: "eye",
              onSelect: openDetails,
            },
          ];
          if (["active", "successful", "ended"].includes(campaign.status)) {
            items.push({
              label: t("actions.viewPublic"),
              iconName: "external-link",
              onSelect: () =>
                window.open(
                  `/campaigns/${campaign.slug}`,
                  "_blank",
                  "noopener,noreferrer",
                ),
            });
          }
          if (
            campaign.status === "submitted" ||
            campaign.status === "cancelled"
          ) {
            // Review founder verification and the Telegram link in the detail flow.
            items.push({
              label: t(
                !IDENTITY_VERIFICATION_ENABLED || campaign.ownerVerified
                  ? `actions.${campaign.status === "submitted" ? "approve" : "reinstate"}`
                  : "verification.review",
              ),
              iconName:
                !IDENTITY_VERIFICATION_ENABLED || campaign.ownerVerified
                  ? "check-circle"
                  : "shield-check",
              onSelect: openDetails,
            });
          }
          if (campaign.status === "submitted") {
            items.push({
              label: t("actions.sendBack"),
              iconName: "rotate-ccw",
              onSelect: () =>
                setReasonTarget({ row: campaign, action: "sendBack" }),
            });
          } else if (campaign.status === "active") {
            items.push({
              label: t("actions.takedown"),
              iconName: "ban",
              tone: "danger",
              onSelect: () =>
                setReasonTarget({ row: campaign, action: "takedown" }),
            });
          }
          return items;
        }}
      />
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
