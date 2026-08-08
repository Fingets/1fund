/**
 * Telegram Channel Card (admin)
 *
 * Shows the campaign's provisioned channel and lets an admin rotate the link —
 * for a recreated channel, an expired invite, or a campaign that went live
 * before the channel requirement existed (those have no link until an admin
 * adds one here).
 *
 * Approval collects the link through the moderation panel instead; this card
 * is the out-of-band repair path.
 */

"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import ActionButton from "@/components/ui/action-button";
import { Icon } from "@/utils/icon-mapping";
import { TelegramLinkModal } from "./telegram-link-modal";

type Props = {
  telegramLink: string | null;
  /** Should store the link and refetch; rejects (throws) on failure. */
  onApply: (inviteLink: string) => Promise<void>;
};

export function TelegramChannelCard({ telegramLink, onApply }: Props) {
  const t = useTranslations("adminCampaigns.telegram");
  const [editing, setEditing] = useState(false);
  const [working, setWorking] = useState(false);

  const handleConfirm = async (inviteLink: string) => {
    setWorking(true);
    try {
      await onApply(inviteLink);
      toast.success(t("updated"));
      setEditing(false);
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setWorking(false);
    }
  };

  return (
    <section className="space-y-4 rounded-2xl border border-border bg-surface p-6">
      <h2 className="text-sm font-semibold text-foreground">{t("title")}</h2>
      {telegramLink ? (
        <a
          href={telegramLink}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2 break-all text-sm text-foreground underline-offset-2 hover:underline"
        >
          <Icon name="speech" size={16} className="shrink-0 text-muted" />
          {telegramLink}
        </a>
      ) : (
        <p className="text-sm text-muted">{t("none")}</p>
      )}
      <ActionButton
        label={telegramLink ? t("replaceAction") : t("setAction")}
        variant="outline"
        className="w-full justify-center"
        onClick={() => setEditing(true)}
        disabled={working}
      />
      {editing && (
        <TelegramLinkModal
          open
          title={telegramLink ? t("replaceTitle") : t("setTitle")}
          description={t("cardBody")}
          label={t("label")}
          placeholder={t("placeholder")}
          helperText={t("helper")}
          validationMessage={t("validation")}
          confirmText={t("save")}
          cancelText={t("cancel")}
          initialValue={telegramLink ?? ""}
          loading={working}
          onConfirm={handleConfirm}
          onCancel={() => setEditing(false)}
        />
      )}
    </section>
  );
}
