/**
 * Admin announcements — audience estimates, broadcast send, and history.
 *
 * Estimates are head-only counts of active non-admin profiles, fetched once on
 * mount (a rough "who would receive this" figure — they don't track sends).
 * Sending goes through the admin-only SECURITY DEFINER RPC
 * admin_broadcast_notification, which inserts one notification per active
 * non-admin profile in the audience and audit-logs itself. History reads that
 * audit trail from admin_audit_log, capped at the latest HISTORY_LIMIT (20)
 * broadcasts — no pagination by design.
 */

"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { createClient } from "@/utils/supabase/client";
import { formatNumber } from "@/utils/format";
import {
  HISTORY_LIMIT,
  type AudienceEstimates,
  type BroadcastAudience,
  type BroadcastHistoryRow,
} from "../_types/admin-announcements.types";

const EMPTY_ESTIMATES: AudienceEstimates = {
  all: 0,
  founders: 0,
  supporters: 0,
};

/** details jsonb shape written by the RPC: {audience, title, recipients}. */
function parseDetails(
  details: unknown,
): Pick<BroadcastHistoryRow, "audience" | "title" | "recipients"> {
  const d = (details ?? {}) as Record<string, unknown>;
  const audience: BroadcastAudience =
    d.audience === "founders" || d.audience === "supporters"
      ? d.audience
      : "all";
  return {
    audience,
    title: typeof d.title === "string" ? d.title : "",
    recipients: typeof d.recipients === "number" ? d.recipients : 0,
  };
}

export function useAnnouncementsData() {
  const t = useTranslations("adminAnnouncements");
  // Latest `t` for async work without making it a reactive dependency —
  // next-intl's t is not guaranteed stable across renders (see hooks/use-kyc.ts).
  const tRef = useRef(t);
  tRef.current = t;
  const [estimates, setEstimates] =
    useState<AudienceEstimates>(EMPTY_ESTIMATES);
  const [history, setHistory] = useState<BroadcastHistoryRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [fetchIndex, setFetchIndex] = useState(0);

  useEffect(() => {
    const supabase = createClient();
    let active = true;
    setLoading(true);
    (async () => {
      try {
        // Estimates only on the first pass — refreshes after a send only
        // re-read the history.
        if (fetchIndex === 0) {
          const countActive = (role?: "founder" | "supporter") => {
            const query = supabase
              .from("profiles")
              .select("id", { count: "exact", head: true })
              .eq("status", "active");
            return role ? query.eq("role", role) : query.neq("role", "admin");
          };
          const [allRes, foundersRes, supportersRes] = await Promise.all([
            countActive(),
            countActive("founder"),
            countActive("supporter"),
          ]);
          const firstError =
            allRes.error ?? foundersRes.error ?? supportersRes.error;
          if (firstError) throw firstError;
          if (!active) return;
          setEstimates({
            all: allRes.count ?? 0,
            founders: foundersRes.count ?? 0,
            supporters: supportersRes.count ?? 0,
          });
        }

        // History straight from the RPC's audit trail (admin-readable under
        // RLS). Capped at the latest HISTORY_LIMIT — no pagination.
        const { data, error } = await supabase
          .from("admin_audit_log")
          .select("id, created_at, details")
          .eq("action", "broadcast_notification")
          .order("created_at", { ascending: false })
          .limit(HISTORY_LIMIT);
        if (error) throw error;
        if (!active) return;
        setHistory(
          (data ?? []).map((row) => ({
            id: row.id,
            createdAt: row.created_at,
            ...parseDetails(row.details),
          })),
        );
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
  }, [fetchIndex]);

  /** Fires the broadcast RPC. Resolves true on success (history refreshes). */
  const send = useCallback(
    async (
      title: string,
      message: string,
      audience: BroadcastAudience,
    ): Promise<boolean> => {
      const supabase = createClient();
      const { data, error } = await supabase.rpc(
        "admin_broadcast_notification",
        {
          p_title: title,
          p_message: message,
          p_audience: audience,
        },
      );
      if (error) {
        toast.error(tRef.current("toasts.sendFailed"));
        return false;
      }
      toast.success(
        tRef.current("toasts.sent", { count: formatNumber(data ?? 0) }),
      );
      setFetchIndex((i) => i + 1);
      return true;
    },
    [],
  );

  return { estimates, history, loading, send };
}
