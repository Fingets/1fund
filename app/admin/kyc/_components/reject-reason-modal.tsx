/**
 * Reject Reason Modal Component
 * Requires a written reason before a KYC request can be rejected. The parent
 * passes the actual decision call; this modal owns the reason field,
 * validation, the submit lifecycle, and the outcome toasts.
 */

"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import Modal from "@/components/ui/modal";
import ActionButton from "@/components/ui/action-button";
import { Textarea } from "@/components/ui/form-controls";
import { toErrorMessage } from "../_hooks/use-kyc-queue-data";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Called with the trimmed reason; should reject (throw) on failure. */
  onConfirm: (reason: string) => Promise<void>;
};

export function RejectReasonModal({ open, onOpenChange, onConfirm }: Props) {
  const t = useTranslations("adminKyc.rejectModal");
  const tToasts = useTranslations("adminKyc.toasts");
  const [reason, setReason] = useState("");
  const [validationError, setValidationError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleOpenChange = (next: boolean) => {
    if (submitting) return;
    if (!next) {
      setReason("");
      setValidationError(null);
    }
    onOpenChange(next);
  };

  const handleConfirm = async () => {
    const trimmed = reason.trim();
    if (!trimmed) {
      setValidationError(t("validation"));
      return;
    }
    setSubmitting(true);
    try {
      await onConfirm(trimmed);
      toast.success(tToasts("rejectedToast"));
      setReason("");
      setValidationError(null);
      onOpenChange(false);
    } catch (e) {
      toast.error(toErrorMessage(e));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={open}
      onOpenChange={handleOpenChange}
      title={t("title")}
      size="md"
      footer={
        <div className="grid grid-cols-2 gap-3">
          <ActionButton
            label={t("cancel")}
            variant="outline"
            className="w-full justify-center"
            onClick={() => handleOpenChange(false)}
            disabled={submitting}
          />
          <ActionButton
            label={t("confirm")}
            className="w-full justify-center !bg-red-600 !text-white hover:!bg-red-700"
            onClick={handleConfirm}
            disabled={submitting}
          />
        </div>
      }
    >
      <Textarea
        label={t("label")}
        required
        value={reason}
        onChange={(value) => {
          setReason(value);
          if (validationError) setValidationError(null);
        }}
        placeholder={t("placeholder")}
        rows={4}
        error={validationError ?? undefined}
        disabled={submitting}
      />
    </Modal>
  );
}
