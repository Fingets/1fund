/**
 * Existing-reservation card.
 *
 * Shown on the campaign page when the signed-in supporter already holds an
 * ACTIVE reservation here. Makes the update path explicit (the database has
 * always upserted in place — ADR-016) and offers cancellation without leaving
 * the page. Amounts stay canonical UZS like the rest of the reserve flow.
 */

"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { Icon } from "@/utils/icon-mapping";
import ConfirmationModal from "@/components/ui/confirmation-modal";
import { formatCurrency } from "@/utils/format";
import { cancelReservation } from "@/services/reservation-service";
import type { MyReservation } from "../_hooks/use-my-reservation";

export function ExistingReservationCard({
  reservation,
  campaignName,
  onUpdate,
  onCancelled,
}: {
  reservation: MyReservation;
  campaignName: string;
  /** Opens the reserve modal prefilled with the current reservation */
  onUpdate: () => void;
  /** Parent refresh after a successful cancellation */
  onCancelled: () => void;
}) {
  const t = useTranslations("supporterProjectDetail.existingReservation");
  const [confirming, setConfirming] = useState(false);
  const [cancelling, setCancelling] = useState(false);

  const handleCancel = async () => {
    setCancelling(true);
    try {
      await cancelReservation(reservation.id);
      toast.success(t("cancelSuccess"));
      setConfirming(false);
      onCancelled();
    } catch {
      toast.error(t("cancelError"));
    } finally {
      setCancelling(false);
    }
  };

  return (
    <div className="rounded-xl border border-[var(--accent)]/40 bg-[var(--accent)]/5 p-4 sm:p-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <Icon name="check-circle" size={22} className="mt-0.5 text-accent" />
          <div>
            <p className="font-semibold text-foreground">
              {t("title", { amount: formatCurrency(reservation.amount) })}
            </p>
            <p className="text-sm text-muted">
              {reservation.tierName
                ? t("tierLine", { tier: reservation.tierName })
                : t("customLine")}
              {" · "}
              <span className="font-mono">{reservation.ref}</span>
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-3">
          <button
            type="button"
            onClick={onUpdate}
            className="rounded-lg border border-[var(--foreground)] bg-[var(--foreground)] px-4 py-2 text-sm text-[var(--background)] transition-opacity hover:opacity-90"
          >
            {t("update")}
          </button>
          <button
            type="button"
            onClick={() => setConfirming(true)}
            className="text-sm text-red-600 hover:underline"
          >
            {t("cancel")}
          </button>
        </div>
      </div>

      {confirming && (
        <ConfirmationModal
          open
          tone="danger"
          title={t("confirmTitle")}
          description={t("confirmBody", {
            ref: reservation.ref,
            campaign: campaignName,
          })}
          confirmText={t("confirmCta")}
          cancelText={t("keep")}
          loading={cancelling}
          onConfirm={handleCancel}
          onCancel={() => setConfirming(false)}
        />
      )}
    </div>
  );
}
