/**
 * Admin overview — one admin_get_overview_stats() RPC round-trip.
 *
 * Platform-wide aggregates can't be computed client-side (owner-scoped RLS +
 * the API max_rows cap), so the SECURITY DEFINER RPC (is_admin()-guarded)
 * returns everything the page needs as one jsonb payload.
 */

"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/utils/supabase/client";
import {
  EMPTY_OVERVIEW,
  type OverviewStats,
} from "../_types/overview.types";

export function useAdminOverviewData(): {
  stats: OverviewStats;
  loading: boolean;
  error: boolean;
} {
  const [stats, setStats] = useState<OverviewStats>(EMPTY_OVERVIEW);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    const supabase = createClient();
    let active = true;
    (async () => {
      const { data, error: rpcError } = await supabase.rpc(
        "admin_get_overview_stats",
      );
      if (!active) return;
      if (rpcError || !data) {
        setError(true);
      } else {
        setStats(data as unknown as OverviewStats);
      }
      setLoading(false);
    })();
    return () => {
      active = false;
    };
  }, []);

  return { stats, loading, error };
}
