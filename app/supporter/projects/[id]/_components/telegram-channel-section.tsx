/**
 * Telegram Channel Section (supporter)
 *
 * The campaign's private Telegram channel, shown on the campaign page to a
 * supporter who already holds an active reservation — so they can find their
 * way back to it without digging through reservation history.
 *
 * Visibility is decided by RLS (migration 0037), not by this component: a
 * visitor with no reservation never receives the link, so there is nothing to
 * render for them.
 */

"use client";

import { useTranslations } from "next-intl";
import { Icon } from "@/utils/icon-mapping";
import { TelegramJoinButton } from "@/components/ui/telegram-join-button";

interface TelegramChannelSectionProps {
  inviteLink: string | null;
}

export function TelegramChannelSection({
  inviteLink,
}: TelegramChannelSectionProps) {
  const t = useTranslations("supporterProjectDetail.telegram");

  if (!inviteLink) return null;

  return (
    <section className="flex flex-col gap-4 rounded-2xl border border-border bg-[var(--surface)] p-5 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-start gap-3">
        <Icon name="speech" size={20} className="mt-0.5 shrink-0 text-muted" />
        <div className="min-w-0 space-y-1">
          <h2 className="text-sm font-semibold text-foreground">
            {t("title")}
          </h2>
          <p className="text-sm text-muted">{t("description")}</p>
        </div>
      </div>
      <TelegramJoinButton
        inviteLink={inviteLink}
        className="shrink-0 self-start sm:self-auto"
      />
    </section>
  );
}
