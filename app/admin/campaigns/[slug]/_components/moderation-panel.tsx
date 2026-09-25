/**
 * Moderation Panel Component
 * Current status plus the legal transitions for it: approve / send back
 * (submitted), take down (active), reinstate (cancelled). The RPC enforces
 * the matrix server-side; this panel only ever offers those four actions.
 *
 * Activating (approve / reinstate) additionally collects the campaign's
 * Telegram invite link — the admin creates the channel by hand first, and the
 * RPC refuses to activate without one (migration 0037).
 */

"use client";

import { IDENTITY_VERIFICATION_ENABLED } from "@/constants/features";
import { useState } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import ActionButton from "@/components/ui/action-button";
import { cn } from "@/utils/class-names";
import type { ModerationStatus } from "@/services/admin-campaigns-service";
import { ReasonModal } from "./reason-modal";
import { TelegramLinkModal } from "./telegram-link-modal";
import {
  STATUS_LABEL_KEYS,
  STATUS_PILL_CLASSES,
  type CampaignStatus,
} from "../../_types/admin-campaigns.types";

type ActivateAction = "approve" | "reinstate";
type ReasonAction = "sendBack" | "takedown";

/** Toast key per action, matched to the RPC's target status. */
const ACTIONS: Record<
  ActivateAction | ReasonAction,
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
  ownerVerified: boolean;
  /** Existing channel link, prefilled when reinstating a cancelled campaign. */
  telegramLink?: string | null;
  /** Should run the transition and refetch; rejects (throws) on failure. */
  onApply: (
    newStatus: ModerationStatus,
    reason?: string,
    telegramLink?: string,
  ) => Promise<void>;
};

export function ModerationPanel({
  status,
  name,
  ownerVerified,
  telegramLink,
  onApply,
}: Props) {
  const t = useTranslations("adminCampaigns");
  const [activateAction, setActivateAction] = useState<ActivateAction | null>(
    null,
  );
  const [reasonAction, setReasonAction] = useState<ReasonAction | null>(null);
  const [working, setWorking] = useState(false);

  const runAction = async (
    action: ActivateAction | ReasonAction,
    { reason, link }: { reason?: string; link?: string } = {},
  ) => {
    setWorking(true);
    try {
      await onApply(ACTIONS[action].newStatus, reason, link);
      toast.success(t(`toasts.${ACTIONS[action].toastKey}`));
      setActivateAction(null);
      setReasonAction(null);
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setWorking(false);
    }
  };

  const activateKey =
    activateAction === "approve" ? "confirmApprove" : "confirmReinstate";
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
      {IDENTITY_VERIFICATION_ENABLED &&
        !ownerVerified &&
        (status === "submitted" || status === "cancelled") && (
          <div className="space-y-2 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
            <p className="font-medium">{t("verification.title")}</p>
            <p>{t("verification.description")}</p>
            <Link
              href="/admin/kyc"
              className="inline-flex font-semibold underline underline-offset-4"
            >
              {t("verification.review")}
            </Link>
          </div>
        )}
      {status === "submitted" && (
        <div className="space-y-3">
          <ActionButton
            label={t("actions.approve")}
            icon="check"
            className="w-full justify-center"
            onClick={() => setActivateAction("approve")}
            disabled={
              working || (IDENTITY_VERIFICATION_ENABLED && !ownerVerified)
            }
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
          onClick={() => setActivateAction("reinstate")}
          disabled={
            working || (IDENTITY_VERIFICATION_ENABLED && !ownerVerified)
          }
        />
      )}
      {activateAction && (
        <TelegramLinkModal
          open
          title={t(`${activateKey}.title`)}
          description={t(`${activateKey}.body`, { name })}
          label={t("telegram.label")}
          placeholder={t("telegram.placeholder")}
          helperText={t("telegram.helper")}
          validationMessage={t("telegram.validation")}
          confirmText={t(`${activateKey}.confirm`)}
          cancelText={t(`${activateKey}.cancel`)}
          initialValue={telegramLink ?? ""}
          loading={working}
          onConfirm={(link) => runAction(activateAction, { link })}
          onCancel={() => setActivateAction(null)}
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
          onConfirm={(reason) => runAction(reasonAction, { reason })}
          onCancel={() => setReasonAction(null)}
        />
      )}
    </section>
  );
}
