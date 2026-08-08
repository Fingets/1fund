/**
 * Telegram Link Modal
 *
 * Gate on activating a campaign: the administrator creates the campaign's
 * private Telegram channel by hand, then pastes its invite link here. The RPC
 * stores the link and flips the status in one transaction (migration 0037), so
 * a campaign cannot reach `active` without a channel for its founder and
 * supporters to join.
 *
 * Also reused to rotate the link on an already-live campaign, where an
 * existing value is prefilled. Validation here is for the operator's benefit —
 * the database check constraint is the authority.
 */

"use client";

import { useState } from "react";
import Modal from "@/components/ui/modal";
import ActionButton from "@/components/ui/action-button";
import { Input } from "@/components/ui/form-controls";
import { normalizeTelegramInvite } from "@/utils/telegram-link";

type TelegramLinkModalProps = {
  open: boolean;
  title: string;
  description?: string;
  label: string;
  placeholder: string;
  helperText: string;
  confirmText: string;
  cancelText: string;
  validationMessage: string;
  /** Prefilled when replacing an existing link (rotate / reinstate). */
  initialValue?: string;
  loading?: boolean;
  /** Called with the normalized `https://t.me/…` link. */
  onConfirm: (inviteLink: string) => void;
  onCancel: () => void;
};

export function TelegramLinkModal({
  open,
  title,
  description,
  label,
  placeholder,
  helperText,
  confirmText,
  cancelText,
  validationMessage,
  initialValue = "",
  loading,
  onConfirm,
  onCancel,
}: TelegramLinkModalProps) {
  const [link, setLink] = useState(initialValue);
  const [validationError, setValidationError] = useState<string | null>(null);

  const handleOpenChange = (next: boolean) => {
    if (loading) return;
    if (!next) {
      setLink(initialValue);
      setValidationError(null);
      onCancel();
    }
  };

  const handleConfirm = () => {
    const normalized = normalizeTelegramInvite(link);
    if (!normalized) {
      setValidationError(validationMessage);
      return;
    }
    onConfirm(normalized);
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
            className="w-full justify-center"
            onClick={handleConfirm}
            disabled={loading}
          />
        </div>
      }
    >
      <div className="space-y-4">
        {description && <p className="text-sm text-muted">{description}</p>}
        <Input
          label={label}
          required
          value={link}
          onChange={(value) => {
            setLink(value);
            if (validationError) setValidationError(null);
          }}
          placeholder={placeholder}
          helperText={helperText}
          error={validationError ?? undefined}
          disabled={loading}
          maxLength={500}
        />
      </div>
    </Modal>
  );
}
