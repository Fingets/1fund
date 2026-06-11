/**
 * Referral Link Card (6.7)
 * Shows the supporter's personal referral link with copy + share actions.
 * The link uses the public site base (deterministic, so the displayed and
 * shared URLs always match) plus a ?ref= code that a future backend would
 * attribute pledges to.
 */

"use client";

import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { Link2, Send, MessageCircle } from "lucide-react";

/** Public site base for shareable links (the brand domain). */
const SITE_BASE_URL = "https://1fund.uz";

interface ReferralLinkCardProps {
  referralCode: string;
}

export function ReferralLinkCard({ referralCode }: ReferralLinkCardProps) {
  const t = useTranslations("supporterMisc.referrals.linkCard");
  const referralUrl = `${SITE_BASE_URL}/register?ref=${referralCode}`;
  const shareTitle = t("shareText");

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(referralUrl);
      toast.success(t("copied"));
    } catch {
      toast.error(t("copyFailed"));
    }
  };

  const openShare = (url: string) => {
    window.open(url, "_blank", "noopener,noreferrer");
  };

  return (
    <div className="rounded-2xl border border-border bg-[var(--surface)] p-6 shadow-sm space-y-4">
      <div>
        <h2 className="text-lg font-bold text-foreground mb-1">{t("title")}</h2>
        <p className="text-sm text-muted">{t("subtitle")}</p>
      </div>

      <div className="flex flex-col sm:flex-row gap-2">
        <input
          readOnly
          value={referralUrl}
          aria-label={t("title")}
          onFocus={(e) => e.currentTarget.select()}
          className="flex-1 rounded-lg border border-border bg-background px-4 py-3 text-sm font-mono text-foreground outline-none"
        />
        <button
          onClick={copyLink}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-[var(--foreground)] bg-[var(--foreground)] text-[var(--background)] px-5 py-3 text-sm font-medium hover:opacity-90 transition-opacity"
        >
          <Link2 size={16} />
          {t("copy")}
        </button>
      </div>

      <div className="flex items-center gap-2">
        <button
          onClick={() =>
            openShare(
              `https://t.me/share/url?url=${encodeURIComponent(referralUrl)}&text=${encodeURIComponent(shareTitle)}`,
            )
          }
          className="inline-flex items-center gap-2 rounded-lg border border-border px-4 py-2 text-sm hover:bg-background transition-colors"
        >
          <Send size={16} className="text-muted" />
          Telegram
        </button>
        <button
          onClick={() =>
            openShare(
              `https://wa.me/?text=${encodeURIComponent(`${shareTitle} ${referralUrl}`)}`,
            )
          }
          className="inline-flex items-center gap-2 rounded-lg border border-border px-4 py-2 text-sm hover:bg-background transition-colors"
        >
          <MessageCircle size={16} className="text-muted" />
          WhatsApp
        </button>
      </div>
    </div>
  );
}
