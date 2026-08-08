/**
 * Telegram Channel Banner (founder)
 *
 * Once an administrator approves the campaign they create its private Telegram
 * channel and store the invite (migration 0037). This is the founder's way in:
 * it appears on the campaign's own detail page as soon as a channel exists,
 * and stays hidden otherwise rather than advertising a channel that has not
 * been provisioned.
 */

"use client";

import { useTranslations } from "next-intl";
import { Icon } from "@/utils/icon-mapping";
import { TelegramJoinButton } from "@/components/ui/telegram-join-button";

interface TelegramChannelBannerProps {
  inviteLink: string | undefined;
}

export function TelegramChannelBanner({
  inviteLink,
}: TelegramChannelBannerProps) {
  const t = useTranslations("founderProjectDetail.telegram");

  if (!inviteLink) return null;

  return (
    <div className="flex flex-col gap-4 rounded-2xl border border-border bg-[var(--surface)] p-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-start gap-3">
        <Icon name="speech" size={20} className="mt-0.5 shrink-0 text-muted" />
        <div className="min-w-0 space-y-1">
          <p className="text-sm font-semibold text-foreground">{t("title")}</p>
          <p className="text-sm text-muted">{t("description")}</p>
        </div>
      </div>
      <TelegramJoinButton
        inviteLink={inviteLink}
        className="shrink-0 self-start sm:self-auto"
      />
    </div>
  );
}
