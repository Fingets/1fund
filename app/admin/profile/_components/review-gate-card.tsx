/**
 * Review Gate Card
 * Shows and flips the review_gate_enabled platform setting. ON: newly
 * submitted campaigns wait for approval in the /admin/campaigns review queue;
 * OFF: they publish instantly. Every flip is confirmed in a modal first.
 */

"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import ConfirmationModal from "@/components/ui/confirmation-modal";
import { cn } from "@/utils/class-names";
import { formatDate } from "@/utils/format";

interface ReviewGateCardProps {
  enabled: boolean;
  updatedAt: string | null;
  /** Resolves true on success — the confirmation modal closes only then. */
  onSave: (enabled: boolean) => Promise<boolean>;
}

export function ReviewGateCard({
  enabled,
  updatedAt,
  onSave,
}: ReviewGateCardProps) {
  const t = useTranslations("adminSettings");
  const [confirming, setConfirming] = useState(false);
  const [working, setWorking] = useState(false);

  const nextValue = !enabled;
  const confirmKey = nextValue ? "confirmEnable" : "confirmDisable";

  const handleConfirm = async () => {
    setWorking(true);
    const ok = await onSave(nextValue);
    setWorking(false);
    if (ok) setConfirming(false);
  };

  return (
    <section className="rounded-2xl border border-border bg-[var(--surface)] p-6 shadow-sm">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h3 className="text-base font-semibold text-foreground">
            {t("gate.title")}
          </h3>
          <p className="mt-1 text-sm text-foreground/70">
            {t("gate.description")}
          </p>
        </div>
        {/* Inline switch mirroring the founder settings ToggleSwitch idiom —
            that component is feature-private under app/founder/settings. */}
        <button
          type="button"
          role="switch"
          aria-checked={enabled}
          aria-label={t("gate.title")}
          onClick={() => setConfirming(true)}
          className={cn(
            "relative inline-flex h-6 w-11 flex-shrink-0 items-center rounded-full transition-colors",
            enabled ? "bg-[var(--accent)]" : "bg-[var(--border)]",
          )}
        >
          <span
            className={cn(
              "inline-block h-4 w-4 transform rounded-full bg-white transition-transform",
              enabled ? "translate-x-6" : "translate-x-1",
            )}
          />
        </button>
      </div>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
        <span
          className={cn(
            "inline-flex rounded-full border px-2.5 py-0.5 text-xs font-medium",
            enabled
              ? "border-emerald-200 bg-emerald-50 text-emerald-700"
              : "border-amber-200 bg-amber-50 text-amber-700",
          )}
        >
          {t(enabled ? "gate.stateOn" : "gate.stateOff")}
        </span>
        {updatedAt && (
          <span className="text-xs text-muted">
            {t("lastUpdated", { date: formatDate(updatedAt) })}
          </span>
        )}
      </div>
      {confirming && (
        <ConfirmationModal
          open
          tone={nextValue ? "default" : "danger"}
          title={t(`gate.${confirmKey}.title`)}
          description={t(`gate.${confirmKey}.body`)}
          confirmText={t("gate.confirm")}
          cancelText={t("gate.cancel")}
          loading={working}
          onConfirm={handleConfirm}
          onCancel={() => setConfirming(false)}
        />
      )}
    </section>
  );
}
