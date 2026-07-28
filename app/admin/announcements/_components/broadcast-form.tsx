/**
 * Broadcast Form
 * Compose a platform announcement: title + message + audience select (each
 * option labeled with its live head-count estimate), a notification-style
 * live preview, and a confirmation modal before the send RPC fires. The form
 * clears itself after a successful send.
 */

"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import ActionButton from "@/components/ui/action-button";
import ConfirmationModal from "@/components/ui/confirmation-modal";
import { Input, Select, Textarea } from "@/components/ui/form-controls";
import { formatNumber } from "@/utils/format";
import type {
  AudienceEstimates,
  BroadcastAudience,
} from "../_types/admin-announcements.types";

interface BroadcastFormProps {
  estimates: AudienceEstimates;
  /** Resolves true on success — the confirmation modal closes only then. */
  onSend: (
    title: string,
    message: string,
    audience: BroadcastAudience,
  ) => Promise<boolean>;
}

const AUDIENCES: BroadcastAudience[] = ["all", "founders", "supporters"];

export function BroadcastForm({ estimates, onSend }: BroadcastFormProps) {
  const t = useTranslations("adminAnnouncements");
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [audience, setAudience] = useState<BroadcastAudience>("all");
  const [showValidation, setShowValidation] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [working, setWorking] = useState(false);

  // Option labels carry the live estimate, e.g. "All users (128)" — built in
  // code because <option> text can't take rich content.
  const audienceOptions = AUDIENCES.map((value) => ({
    value,
    label: t(`form.audiences.${value}`, {
      count: formatNumber(estimates[value]),
    }),
  }));

  const trimmedTitle = title.trim();
  const trimmedMessage = message.trim();
  const hasPreview = trimmedTitle.length > 0 || trimmedMessage.length > 0;

  const handleSendClick = () => {
    if (!trimmedTitle || !trimmedMessage) {
      setShowValidation(true);
      return;
    }
    setShowValidation(false);
    setConfirming(true);
  };

  const handleConfirm = async () => {
    setWorking(true);
    const ok = await onSend(trimmedTitle, trimmedMessage, audience);
    setWorking(false);
    if (ok) {
      setConfirming(false);
      setTitle("");
      setMessage("");
    }
  };

  return (
    <section className="rounded-2xl border border-border bg-surface p-6 shadow-sm">
      <h2 className="text-base font-semibold text-foreground">
        {t("form.title")}
      </h2>
      <div className="mt-4 space-y-4">
        <Input
          label={t("form.titleLabel")}
          required
          value={title}
          onChange={(value) => {
            setTitle(value);
            setShowValidation(false);
          }}
          placeholder={t("form.titlePlaceholder")}
        />
        <Textarea
          label={t("form.messageLabel")}
          required
          rows={5}
          value={message}
          onChange={(value) => {
            setMessage(value);
            setShowValidation(false);
          }}
          placeholder={t("form.messagePlaceholder")}
        />
        <Select
          label={t("form.audienceLabel")}
          value={audience}
          onChange={(value) => setAudience(value as BroadcastAudience)}
          options={audienceOptions}
        />
        {hasPreview && (
          <div>
            <p className="text-sm font-medium">{t("form.previewTitle")}</p>
            {/* Renders like a notification card: bold title over plain text. */}
            <div className="mt-1 space-y-1 rounded-2xl border border-border bg-background/60 p-4">
              {trimmedTitle.length > 0 && (
                <p className="text-sm font-semibold text-foreground">
                  {trimmedTitle}
                </p>
              )}
              {trimmedMessage.length > 0 && (
                <p className="whitespace-pre-wrap text-sm text-foreground/80">
                  {trimmedMessage}
                </p>
              )}
            </div>
          </div>
        )}
        {showValidation && (
          <p className="text-xs text-red-600">{t("form.validation")}</p>
        )}
        <div className="flex justify-end">
          <ActionButton label={t("form.send")} onClick={handleSendClick} />
        </div>
      </div>
      {confirming && (
        <ConfirmationModal
          open
          title={t("confirm.title")}
          description={t("confirm.body", {
            audience: t(`audienceLabels.${audience}`),
            count: formatNumber(estimates[audience]),
          })}
          confirmText={t("confirm.confirm")}
          cancelText={t("confirm.cancel")}
          loading={working}
          onConfirm={handleConfirm}
          onCancel={() => setConfirming(false)}
        />
      )}
    </section>
  );
}
