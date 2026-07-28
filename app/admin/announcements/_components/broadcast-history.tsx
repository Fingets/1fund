/**
 * Broadcast History
 * The latest broadcasts read from the admin audit trail: title, audience
 * pill, recipient count, and send date. Capped at the newest 20 by the hook —
 * no pagination.
 */

"use client";

import { useTranslations } from "next-intl";
import { formatDate, formatNumber } from "@/utils/format";
import type { BroadcastHistoryRow } from "../_types/admin-announcements.types";

interface BroadcastHistoryProps {
  rows: BroadcastHistoryRow[];
  loading: boolean;
}

export function BroadcastHistory({ rows, loading }: BroadcastHistoryProps) {
  const t = useTranslations("adminAnnouncements");

  return (
    <section className="rounded-2xl border border-border bg-surface p-6 shadow-sm">
      <h2 className="text-base font-semibold text-foreground">
        {t("history.title")}
      </h2>
      {loading ? (
        <div className="mt-4 space-y-3">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="h-16 animate-pulse rounded-xl bg-border/40"
            />
          ))}
        </div>
      ) : rows.length === 0 ? (
        <p className="mt-4 text-sm text-muted">{t("history.empty")}</p>
      ) : (
        <ul className="mt-4 space-y-3">
          {rows.map((row) => (
            <li
              key={row.id}
              className="rounded-xl border border-border bg-background/60 p-4"
            >
              <div className="flex items-start justify-between gap-3">
                <p className="min-w-0 break-words text-sm font-semibold text-foreground">
                  {row.title}
                </p>
                <span className="flex-shrink-0 text-xs text-muted">
                  {formatDate(row.createdAt)}
                </span>
              </div>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <span className="inline-flex rounded-full border border-border bg-accent/10 px-2.5 py-0.5 text-xs font-medium text-foreground">
                  {t(`audienceLabels.${row.audience}`)}
                </span>
                <span className="text-xs text-muted">
                  {t("history.recipients", {
                    count: formatNumber(row.recipients),
                  })}
                </span>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
