/**
 * Join Telegram Button
 *
 * One control for the campaign's private Telegram channel, shared by the
 * founder project page, the supporter reservation confirmation, and the
 * supporter campaign page. The link itself is admin-provisioned at approval
 * (migration 0037) and reaches the browser only through an RLS-authorized
 * read, so rendering this component is never what grants access — it just
 * presents a link the caller was already entitled to.
 *
 * Renders nothing without a link: an unprovisioned channel should be silent,
 * not a dead or disabled-looking button.
 */

"use client";

import { useTranslations } from "next-intl";
import { Icon } from "@/utils/icon-mapping";
import { cn } from "@/utils/class-names";
import { isValidTelegramInvite } from "@/utils/telegram-link";

interface TelegramJoinButtonProps {
  /** Authorized invite link, or null/undefined when there is none. */
  inviteLink: string | null | undefined;
  /** `solid` for the primary post-reservation moment, `outline` elsewhere. */
  variant?: "solid" | "outline";
  className?: string;
}

export function TelegramJoinButton({
  inviteLink,
  variant = "outline",
  className,
}: TelegramJoinButtonProps) {
  const t = useTranslations("common.telegramChannel");

  // Defence in depth: only ever hand the browser a link that still matches the
  // shape the database constraint enforces.
  const href = inviteLink?.trim();
  if (!isValidTelegramInvite(href)) return null;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(
        "inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium transition-colors",
        variant === "solid"
          ? "border border-[var(--foreground)] bg-[var(--foreground)] text-[var(--background)] hover:opacity-90"
          : "border border-border text-foreground hover:bg-background",
        className,
      )}
    >
      <Icon name="speech" size={16} />
      {t("joinButton")}
    </a>
  );
}
