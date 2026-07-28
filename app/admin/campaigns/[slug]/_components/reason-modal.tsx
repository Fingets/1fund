/**
 * Reason Modal Component
 * Requires a written reason before a moderation action (send back, take down,
 * delete update) proceeds. The parent owns the actual call, loading flag, and
 * outcome toasts; this modal owns the reason field and its validation.
 */

"use client";

import { useState } from "react";
import Modal from "@/components/ui/modal";
import ActionButton from "@/components/ui/action-button";
import { Textarea } from "@/components/ui/form-controls";

type ReasonModalProps = {
  open: boolean;
  title: string;
  label: string;
  placeholder: string;
  confirmText: string;
  cancelText: string;
  validationMessage: string;
  loading?: boolean;
  /** Called with the trimmed, non-empty reason. */
  onConfirm: (reason: string) => void;
  onCancel: () => void;
};

export function ReasonModal({
  open,
  title,
  label,
  placeholder,
  confirmText,
  cancelText,
  validationMessage,
  loading,
  onConfirm,
  onCancel,
}: ReasonModalProps) {
  const [reason, setReason] = useState("");
  const [validationError, setValidationError] = useState<string | null>(null);

  const handleOpenChange = (next: boolean) => {
    if (loading) return;
    if (!next) {
      setReason("");
      setValidationError(null);
      onCancel();
    }
  };

  const handleConfirm = () => {
    const trimmed = reason.trim();
    if (!trimmed) {
      setValidationError(validationMessage);
      return;
    }
    onConfirm(trimmed);
  };

  return (
    <Modal
      open={open}
      onOpenChange={handleOpenChange}
      title={title}
      size="md"
      footer={
        <div className="grid grid-cols-2 gap-3">
          <ActionButton
            label={cancelText}
            variant="outline"
            className="w-full justify-center"
            onClick={() => handleOpenChange(false)}
            disabled={loading}
          />
          <ActionButton
            label={confirmText}
            className="w-full justify-center !bg-red-600 !text-white hover:!bg-red-700"
            onClick={handleConfirm}
            disabled={loading}
          />
        </div>
      }
    >
      <Textarea
        label={label}
        required
        value={reason}
        onChange={(value) => {
          setReason(value);
          if (validationError) setValidationError(null);
        }}
        placeholder={placeholder}
        rows={4}
        error={validationError ?? undefined}
        disabled={loading}
      />
    </Modal>
  );
}
