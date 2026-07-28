/**
 * Moderation Panel Component
 * Current status plus the legal transitions for it: approve / send back
 * (submitted), take down (active), reinstate (cancelled). The RPC enforces
 * the matrix server-side; this panel only ever offers those four actions.
 */

"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import ActionButton from "@/components/ui/action-button";
import ConfirmationModal from "@/components/ui/confirmation-modal";
import { cn } from "@/utils/class-names";
import type { ModerationStatus } from "@/services/admin-campaigns-service";
import { ReasonModal } from "./reason-modal";
import {
  STATUS_LABEL_KEYS,
  STATUS_PILL_CLASSES,
  type CampaignStatus,
} from "../../_types/admin-campaigns.types";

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

type Props = {
  status: CampaignStatus;
  name: string;
  /** Should run the transition and refetch; rejects (throws) on failure. */
  onApply: (newStatus: ModerationStatus, reason?: string) => Promise<void>;
};

export function ModerationPanel({ status, name, onApply }: Props) {
  const t = useTranslations("adminCampaigns");
  const [confirmAction, setConfirmAction] = useState<ConfirmAction | null>(
    null,
  );
  const [reasonAction, setReasonAction] = useState<ReasonAction | null>(null);
  const [working, setWorking] = useState(false);

  const runAction = async (
    action: ConfirmAction | ReasonAction,
    reason?: string,
  ) => {
    setWorking(true);
    try {
      await onApply(ACTIONS[action].newStatus, reason);
      toast.success(t(`toasts.${ACTIONS[action].toastKey}`));
      setConfirmAction(null);
      setReasonAction(null);
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setWorking(false);
    }
  };

  const confirmKey =
    confirmAction === "approve" ? "confirmApprove" : "confirmReinstate";
  const reasonKey =
    reasonAction === "sendBack" ? "reasonSendBack" : "reasonTakedown";

  return (
    <section className="space-y-4 rounded-2xl border border-border bg-surface p-6">
      <h2 className="text-sm font-semibold text-foreground">
        {t("detail.moderation")}
      </h2>
      <div className="flex items-center gap-2 text-sm">
        <span className="text-muted">{t("detail.currentStatus")}</span>
        <span
          className={cn(
            "inline-flex rounded-full border px-3 py-1 text-xs font-medium",
            STATUS_PILL_CLASSES[status],
          )}
        >
          {STATUS_LABEL_KEYS[status]
            ? t(`statusLabels.${STATUS_LABEL_KEYS[status]}`)
            : status}
        </span>
      </div>
      {status === "submitted" && (
        <div className="space-y-3">
          <ActionButton
            label={t("actions.approve")}
            icon="check"
            className="w-full justify-center"
            onClick={() => setConfirmAction("approve")}
            disabled={working}
          />
          <ActionButton
            label={t("actions.sendBack")}
            variant="outline"
            className="w-full justify-center"
            onClick={() => setReasonAction("sendBack")}
            disabled={working}
          />
        </div>
      )}
      {status === "active" && (
        <ActionButton
          label={t("actions.takedown")}
          variant="outline"
          className="w-full justify-center !border-red-200 !text-red-600 hover:!bg-red-50"
          onClick={() => setReasonAction("takedown")}
          disabled={working}
        />
      )}
      {status === "cancelled" && (
        <ActionButton
          label={t("actions.reinstate")}
          className="w-full justify-center"
          onClick={() => setConfirmAction("reinstate")}
          disabled={working}
        />
      )}
      {confirmAction && (
        <ConfirmationModal
          open
          title={t(`${confirmKey}.title`)}
          description={t(`${confirmKey}.body`, { name })}
          confirmText={t(`${confirmKey}.confirm`)}
          cancelText={t(`${confirmKey}.cancel`)}
          loading={working}
          onConfirm={() => runAction(confirmAction)}
          onCancel={() => setConfirmAction(null)}
          iconName="check"
        />
      )}
      {reasonAction && (
        <ReasonModal
          open
          title={t(`${reasonKey}.title`)}
          label={t(`${reasonKey}.label`)}
          placeholder={t(`${reasonKey}.placeholder`)}
          validationMessage={t(`${reasonKey}.validation`)}
          confirmText={t(`${reasonKey}.confirm`)}
          cancelText={t(`${reasonKey}.cancel`)}
          loading={working}
          onConfirm={(reason) => runAction(reasonAction, reason)}
          onCancel={() => setReasonAction(null)}
        />
      )}
    </section>
  );
}
