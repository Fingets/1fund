/**
 * Shared in-place load-error state.
 *
 * For pages whose data fetch FAILED — distinct from an empty state, so an
 * outage or RLS regression never renders as "no data" (the 0028 incident
 * class). Pass onRetry when the caller has a refetch mechanism.
 */

"use client";

import { useTranslations } from "next-intl";
import { Icon } from "@/utils/icon-mapping";

export default function LoadErrorState({ onRetry }: { onRetry?: () => void }) {
  const t = useTranslations("common.loadError");

  return (
    <div className="rounded-2xl border border-border bg-surface p-8 text-center">
      <Icon name="alert-circle" size={40} className="mx-auto text-red-500" />
      <h2 className="mt-3 text-lg font-semibold text-foreground">
        {t("title")}
      </h2>
      <p className="mt-2 text-sm text-muted">{t("description")}</p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-4 rounded-lg border border-[var(--foreground)] bg-[var(--foreground)] px-5 py-2 text-sm text-[var(--background)] transition-opacity hover:opacity-90"
        >
          {t("retry")}
        </button>
      )}
    </div>
  );
}
