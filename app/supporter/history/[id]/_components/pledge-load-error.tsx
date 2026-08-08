/**
 * Load-error state for the support-history detail page.
 *
 * Rendered when the reservation/payment lookup FAILED — distinct from
 * PledgeNotFound, which means the query succeeded and no such record exists.
 * Without this split, an outage or RLS regression reads as "reservation not
 * found", which is exactly how the 0028 production incident hid itself.
 */

"use client";

import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { Icon } from "@/utils/icon-mapping";

export function PledgeLoadError() {
  const t = useTranslations("supporterRewards.detail.loadError");
  const router = useRouter();

  return (
    <div className="flex flex-col items-center justify-center min-h-[400px] space-y-6 text-center">
      <Icon name="alert-circle" size={64} className="text-red-500" />
      <div className="space-y-2">
        <h2 className="text-2xl font-bold text-foreground">{t("title")}</h2>
        <p className="text-muted">{t("description")}</p>
      </div>
      <button
        onClick={() => router.push("/supporter/history")}
        className="inline-flex items-center gap-2 border border-[var(--foreground)] bg-[var(--foreground)] text-[var(--background)] px-6 py-3 text-sm font-normal hover:opacity-90 transition-opacity rounded-lg"
      >
        <Icon name="left-arrow" size={20} />
        <span>{t("backToHistory")}</span>
      </button>
    </div>
  );
}
