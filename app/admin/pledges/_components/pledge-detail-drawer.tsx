/**
 * Pledge Detail Drawer Component
 * Full view of a selected pledge: facts from the table row, plus the lazily
 * fetched 1:1 transaction and refund rows (admin-readable under RLS). The
 * fulfillment section is an ops correction — a Select of the four statuses
 * applied via the admin_set_pledge_fulfillment RPC
 * (services/admin-money-service).
 */

"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import Drawer from "@/components/ui/drawer";
import ActionButton from "@/components/ui/action-button";
import LoadingState from "@/components/ui/loading-state";
import { Select } from "@/components/ui/form-controls";
import { createClient } from "@/utils/supabase/client";
import { cn } from "@/utils/class-names";
import { formatCurrency, formatDate } from "@/utils/format";
import { setPledgeFulfillment } from "@/services/admin-money-service";
import {
  FULFILLMENT_STATUSES,
  STATUS_LABEL_KEYS,
  STATUS_PILL_CLASSES,
  type AdminPledgeRow,
  type PledgeDetailExtras,
  type PledgeFulfillmentStatus,
} from "../_types/admin-pledges.types";

interface PledgeDetailDrawerProps {
  pledge: AdminPledgeRow;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Fired after the close animation finishes (clears the selection). */
  onClosed: () => void;
  onRefresh: () => void;
}

export function PledgeDetailDrawer({
  pledge,
  open,
  onOpenChange,
  onClosed,
  onRefresh,
}: PledgeDetailDrawerProps) {
  const t = useTranslations("adminPledges");
  const [extras, setExtras] = useState<PledgeDetailExtras | null>(null);
  // Local copy so a successful apply updates the open drawer immediately
  // (the row prop is a snapshot).
  const [savedFulfillment, setSavedFulfillment] =
    useState<PledgeFulfillmentStatus>(pledge.fulfillment);
  const [fulfillment, setFulfillment] = useState<PledgeFulfillmentStatus>(
    pledge.fulfillment,
  );
  const [saving, setSaving] = useState(false);

  // Lazy extras fetch — runs once per selected pledge (drawer remounts per
  // selection via the page's key={pledge.id}).
  useEffect(() => {
    const supabase = createClient();
    let active = true;
    (async () => {
      const [transactionRes, refundRes] = await Promise.all([
        supabase
          .from("transactions")
          .select("gateway, status, paid_at")
          .eq("pledge_id", pledge.id)
          .maybeSingle(),
        supabase
          .from("refunds")
          .select("status, expected_at, completed_at")
          .eq("pledge_id", pledge.id)
          .maybeSingle(),
      ]);
      if (!active) return;
      setExtras({
        transaction: transactionRes.data
          ? {
              gateway: transactionRes.data.gateway,
              status: transactionRes.data.status,
              paidAt: transactionRes.data.paid_at,
            }
          : null,
        refund: refundRes.data
          ? {
              status: refundRes.data.status,
              expectedAt: refundRes.data.expected_at,
              completedAt: refundRes.data.completed_at,
            }
          : null,
      });
    })();
    return () => {
      active = false;
    };
  }, [pledge.id]);

  const handleApplyFulfillment = async () => {
    setSaving(true);
    try {
      await setPledgeFulfillment(pledge.id, fulfillment);
      setSavedFulfillment(fulfillment);
      toast.success(t("toasts.fulfillmentSaved"));
      onRefresh();
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setSaving(false);
    }
  };

  const fulfillmentOptions = FULFILLMENT_STATUSES.map((status) => ({
    value: status,
    label: t(`fulfillmentLabels.${status}`),
  }));

  return (
    <Drawer
      open={open}
      onOpenChange={onOpenChange}
      onCloseComplete={onClosed}
      title={t("drawer.title")}
      subtitle={pledge.txnRef}
    >
      <div className="space-y-6">
        {/* Pledge facts */}
        <section className="space-y-1">
          <SectionLabel>{t("drawer.pledge")}</SectionLabel>
          <InfoRow
            label={t("drawer.amount")}
            value={
              <span className="font-medium">
                {formatCurrency(pledge.amount)}
              </span>
            }
          />
          <InfoRow
            label={t("drawer.status")}
            value={
              <span
                className={cn(
                  "inline-flex rounded-full border px-2.5 py-0.5 text-xs font-medium",
                  STATUS_PILL_CLASSES[pledge.status],
                )}
              >
                {STATUS_LABEL_KEYS[pledge.status]
                  ? t(`statusLabels.${STATUS_LABEL_KEYS[pledge.status]}`)
                  : pledge.status}
              </span>
            }
          />
          <InfoRow
            label={t("drawer.pledgedAt")}
            value={formatDate(pledge.pledgedAt)}
          />
          <InfoRow
            label={t("drawer.backer")}
            value={pledge.backerName ?? "—"}
          />
          <InfoRow
            label={t("drawer.campaign")}
            value={
              pledge.campaignSlug ? (
                <Link
                  href={`/admin/campaigns/${pledge.campaignSlug}`}
                  className="text-accent hover:underline"
                >
                  {pledge.campaignName ?? pledge.campaignSlug}
                </Link>
              ) : (
                (pledge.campaignName ?? "—")
              )
            }
          />
          <InfoRow label={t("drawer.tier")} value={pledge.tierName ?? "—"} />
        </section>

        {extras === null ? (
          <LoadingState size={20} className="py-6" />
        ) : (
          <>
            {/* Transaction (1:1, read-only) */}
            <section className="space-y-1">
              <SectionLabel>{t("drawer.transaction")}</SectionLabel>
              {extras.transaction ? (
                <>
                  <InfoRow
                    label={t("drawer.gateway")}
                    value={extras.transaction.gateway}
                  />
                  <InfoRow
                    label={t("drawer.status")}
                    value={extras.transaction.status}
                  />
                  <InfoRow
                    label={t("drawer.paidAt")}
                    value={
                      extras.transaction.paidAt
                        ? formatDate(extras.transaction.paidAt)
                        : "—"
                    }
                  />
                </>
              ) : (
                <p className="py-1.5 text-sm text-muted">
                  {t("drawer.noTransaction")}
                </p>
              )}
            </section>

            {/* Refund (1:1, read-only) */}
            <section className="space-y-1">
              <SectionLabel>{t("drawer.refund")}</SectionLabel>
              {extras.refund ? (
                <>
                  <InfoRow
                    label={t("drawer.status")}
                    value={extras.refund.status}
                  />
                  <InfoRow
                    label={t("drawer.expectedAt")}
                    value={
                      extras.refund.expectedAt
                        ? formatDate(extras.refund.expectedAt)
                        : "—"
                    }
                  />
                  <InfoRow
                    label={t("drawer.completedAt")}
                    value={
                      extras.refund.completedAt
                        ? formatDate(extras.refund.completedAt)
                        : "—"
                    }
                  />
                </>
              ) : (
                <p className="py-1.5 text-sm text-muted">
                  {t("drawer.noRefund")}
                </p>
              )}
            </section>
          </>
        )}

        {/* Fulfillment correction */}
        <section className="space-y-2">
          <SectionLabel>{t("drawer.fulfillment")}</SectionLabel>
          <div className="flex items-end gap-3">
            <Select
              value={fulfillment}
              onChange={(value) =>
                setFulfillment(value as PledgeFulfillmentStatus)
              }
              options={fulfillmentOptions}
              className="flex-1"
              disabled={saving}
            />
            <ActionButton
              label={t("drawer.apply")}
              variant="outline"
              onClick={handleApplyFulfillment}
              disabled={saving || fulfillment === savedFulfillment}
            />
          </div>
        </section>
      </div>
    </Drawer>
  );
}

function SectionLabel({ children }: { children: ReactNode }) {
  return (
    <div className="text-xs font-semibold uppercase tracking-wider text-muted">
      {children}
    </div>
  );
}

function InfoRow({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4 py-1.5 text-sm">
      <span className="flex-shrink-0 text-muted">{label}</span>
      <span className="min-w-0 text-right">{value}</span>
    </div>
  );
}
