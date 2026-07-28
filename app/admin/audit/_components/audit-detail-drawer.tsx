/**
 * Audit Detail Drawer Component
 * Read-only full view of a selected audit entry: when/admin/action, the
 * target table + full uuid, and the raw details payload pretty-printed —
 * everything comes from the table row, nothing is fetched.
 */

"use client";

import { type ReactNode } from "react";
import { useTranslations } from "next-intl";
import Drawer from "@/components/ui/drawer";
import { formatDate } from "@/utils/format";
import {
  ACTION_LABEL_KEYS,
  type AuditLogRow,
} from "../_types/admin-audit.types";

interface AuditDetailDrawerProps {
  entry: AuditLogRow;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Fired after the close animation finishes (clears the selection). */
  onClosed: () => void;
}

/** "HH:MM" from UTC parts — mirrors the table's manual, Intl-free formatting. */
function formatTimeUTC(isoDate: string): string {
  const d = new Date(isoDate);
  if (Number.isNaN(d.getTime())) return "";
  const hours = String(d.getUTCHours()).padStart(2, "0");
  const minutes = String(d.getUTCMinutes()).padStart(2, "0");
  return `${hours}:${minutes}`;
}

export function AuditDetailDrawer({
  entry,
  open,
  onOpenChange,
  onClosed,
}: AuditDetailDrawerProps) {
  const t = useTranslations("adminAudit");

  return (
    <Drawer
      open={open}
      onOpenChange={onOpenChange}
      onCloseComplete={onClosed}
      title={t("drawer.title")}
    >
      <div className="space-y-6">
        <section className="space-y-1">
          <InfoRow
            label={t("drawer.when")}
            value={
              <>
                {formatDate(entry.createdAt)}
                <span className="ml-1.5 text-xs text-muted">
                  {formatTimeUTC(entry.createdAt)}
                </span>
              </>
            }
          />
          <InfoRow label={t("drawer.admin")} value={entry.adminName ?? "—"} />
          <InfoRow
            label={t("drawer.action")}
            value={
              <span className="inline-flex rounded-full border border-border bg-surface px-2.5 py-0.5 text-xs font-medium text-foreground/70">
                {ACTION_LABEL_KEYS[entry.action]
                  ? t(`actionLabels.${ACTION_LABEL_KEYS[entry.action]}`)
                  : entry.action}
              </span>
            }
          />
          <InfoRow
            label={t("drawer.target")}
            value={
              entry.targetTable ? (
                <span className="min-w-0">
                  <span className="block">{entry.targetTable}</span>
                  {entry.targetId && (
                    <span className="block break-all font-mono text-xs text-muted">
                      {entry.targetId}
                    </span>
                  )}
                </span>
              ) : (
                "—"
              )
            }
          />
        </section>

        <section className="space-y-2">
          <SectionLabel>{t("drawer.details")}</SectionLabel>
          <pre className="overflow-x-auto rounded-2xl border border-border bg-surface p-4 font-mono text-xs text-foreground/80">
            {JSON.stringify(entry.details, null, 2)}
          </pre>
        </section>
      </div>
    </Drawer>
  );
}

function SectionLabel({ children }: { children: ReactNode }) {
  return (
    <div className="text-xs font-semibold uppercase tracking-wider text-muted">
      {children}
    </div>
  );
}

function InfoRow({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4 py-1.5 text-sm">
      <span className="flex-shrink-0 text-muted">{label}</span>
      <span className="min-w-0 text-right">{value}</span>
    </div>
  );
}
