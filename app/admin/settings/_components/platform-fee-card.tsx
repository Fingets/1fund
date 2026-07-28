/**
 * Platform Fee Card
 * Shows and edits the platform_fee_rate setting. The admin types a percentage
 * (7 = 7%); the stored value is the fraction (0.07). The RPC re-validates
 * 0–0.5. The warning box matters: the landing/terms PROSE states the fee and
 * is the product-numbers source of truth (CLAUDE.md) — it must be updated
 * manually to match any change made here.
 */

"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Input } from "@/components/ui/form-controls";
import ActionButton from "@/components/ui/action-button";
import { Icon } from "@/utils/icon-mapping";
import { formatDate, formatPercentage } from "@/utils/format";
import {
  FEE_PERCENT_MAX,
  FEE_PERCENT_MIN,
} from "../_types/admin-settings.types";

interface PlatformFeeCardProps {
  /** Stored fraction (0.07 = 7%). */
  rate: number;
  updatedAt: string | null;
  /** Receives the fraction; resolves true on success. */
  onSave: (rate: number) => Promise<boolean>;
}

/** Fraction → percent string without float noise (0.07 → "7"). */
function toPercentInput(rate: number): string {
  return String(Math.round(rate * 10000) / 100);
}

export function PlatformFeeCard({
  rate,
  updatedAt,
  onSave,
}: PlatformFeeCardProps) {
  const t = useTranslations("adminSettings");
  const [percent, setPercent] = useState(() => toPercentInput(rate));
  const [saving, setSaving] = useState(false);

  const parsed = Number(percent);
  const valid =
    percent.trim() !== "" &&
    Number.isFinite(parsed) &&
    parsed >= FEE_PERCENT_MIN &&
    parsed <= FEE_PERCENT_MAX &&
    // at most 2 decimals (the fraction stores 4)
    Math.round(parsed * 100) === parsed * 100;
  const changed = valid && Math.round(parsed * 100) / 10000 !== rate;

  const handleSave = async () => {
    if (!changed) return;
    setSaving(true);
    const ok = await onSave(Math.round(parsed * 100) / 10000);
    setSaving(false);
    if (ok) setPercent(toPercentInput(Math.round(parsed * 100) / 10000));
  };

  return (
    <section className="rounded-2xl border border-border bg-[var(--surface)] p-6 shadow-sm">
      <h2 className="text-base font-semibold text-foreground">
        {t("fee.title")}
      </h2>
      <p className="mt-1 text-sm text-foreground/70">{t("fee.description")}</p>

      <div className="mt-4 flex flex-wrap items-end gap-3">
        <div className="w-40">
          <Input
            label={t("fee.inputLabel")}
            value={percent}
            onChange={setPercent}
            type="number"
            trailing={<span className="text-sm text-muted">%</span>}
            error={
              percent.trim() !== "" && !valid ? t("fee.validation") : undefined
            }
          />
        </div>
        <ActionButton
          label={t("fee.save")}
          onClick={handleSave}
          disabled={!changed || saving}
        />
        <span className="pb-2 text-sm text-muted">
          {t("fee.currentLabel", { value: formatPercentage(rate * 100) })}
        </span>
      </div>

      {/* Landing/terms prose states the fee — must be kept in sync manually */}
      <div className="mt-4 flex items-start gap-3 rounded-xl border border-border bg-background p-4">
        <span className="mt-0.5 shrink-0 text-foreground/70">
          <Icon name="alert-circle" size={16} />
        </span>
        <div>
          <p className="text-sm font-medium text-foreground">
            {t("fee.warningTitle")}
          </p>
          <p className="mt-0.5 text-sm text-muted">{t("fee.warningBody")}</p>
        </div>
      </div>

      {updatedAt && (
        <p className="mt-3 text-xs text-muted">
          {t("lastUpdated", { date: formatDate(updatedAt) })}
        </p>
      )}
    </section>
  );
}
