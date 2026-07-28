/**
 * Admin platform settings — data hook.
 *
 * Reads both platform_settings rows once (the table is readable by any
 * authenticated user — founders need the gate flag). Writes go through the
 * admin_update_setting RPC (services/admin-campaigns-service.updateSetting),
 * which validates the value shape and audit-logs the change; on success the
 * returned row updates local state — no refetch needed.
 */

"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { createClient } from "@/utils/supabase/client";
import { updateSetting } from "@/services/admin-campaigns-service";
import type { AdminSettingsState } from "../_types/admin-settings.types";

/** Matches the current DB rows so a failed load still renders sane values. */
const DEFAULT_SETTINGS: AdminSettingsState = {
  gateEnabled: true,
  feeRate: 0.07,
  gateUpdatedAt: null,
  feeUpdatedAt: null,
};

/** The RPC returns the updated row; fall back to "now" if the shape drifts. */
function rowUpdatedAt(row: unknown): string {
  if (
    typeof row === "object" &&
    row !== null &&
    "updated_at" in row &&
    typeof row.updated_at === "string"
  ) {
    return row.updated_at;
  }
  return new Date().toISOString();
}

export function useAdminSettingsData() {
  const t = useTranslations("adminSettings");
  // Latest `t` for the fetch effect and save callbacks without making it a
  // reactive dependency — next-intl's t is not guaranteed stable across
  // renders (see app/admin/users/_hooks/use-admin-users-data.ts).
  const tRef = useRef(t);
  tRef.current = t;
  const [settings, setSettings] =
    useState<AdminSettingsState>(DEFAULT_SETTINGS);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const supabase = createClient();
    let active = true;
    (async () => {
      try {
        const { data, error } = await supabase
          .from("platform_settings")
          .select("key, value, updated_at")
          .in("key", ["review_gate_enabled", "platform_fee_rate"]);
        if (error) throw error;
        if (!active) return;
        setSettings((prev) => {
          const next = { ...prev };
          for (const row of data ?? []) {
            if (
              row.key === "review_gate_enabled" &&
              typeof row.value === "boolean"
            ) {
              next.gateEnabled = row.value;
              next.gateUpdatedAt = row.updated_at;
            } else if (
              row.key === "platform_fee_rate" &&
              typeof row.value === "number"
            ) {
              next.feeRate = row.value;
              next.feeUpdatedAt = row.updated_at;
            }
          }
          return next;
        });
      } catch {
        if (!active) return;
        toast.error(tRef.current("toasts.loadFailed"));
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  /** Flips the review gate; resolves true on success so callers can close UI. */
  const saveGate = useCallback(async (enabled: boolean) => {
    try {
      const row = await updateSetting("review_gate_enabled", enabled);
      setSettings((prev) => ({
        ...prev,
        gateEnabled: enabled,
        gateUpdatedAt: rowUpdatedAt(row),
      }));
      toast.success(tRef.current("toasts.gateSaved"));
      return true;
    } catch (e) {
      toast.error((e as Error).message);
      return false;
    }
  }, []);

  /** Saves the fee as a fraction (0.07 = 7%); the RPC enforces 0–0.5. */
  const saveFee = useCallback(async (rate: number) => {
    try {
      const row = await updateSetting("platform_fee_rate", rate);
      setSettings((prev) => ({
        ...prev,
        feeRate: rate,
        feeUpdatedAt: rowUpdatedAt(row),
      }));
      toast.success(tRef.current("toasts.feeSaved"));
      return true;
    } catch (e) {
      toast.error((e as Error).message);
      return false;
    }
  }, []);

  return {
    gateEnabled: settings.gateEnabled,
    feeRate: settings.feeRate,
    gateUpdatedAt: settings.gateUpdatedAt,
    feeUpdatedAt: settings.feeUpdatedAt,
    loading,
    saveGate,
    saveFee,
  };
}
