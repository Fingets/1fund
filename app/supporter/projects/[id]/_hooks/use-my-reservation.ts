/**
 * The viewer's own ACTIVE reservation on this campaign, if any.
 *
 * The database upserts reservations in place (one active row per
 * campaign+supporter, ADR-016), so "reserve again" has always been an update —
 * this hook is what finally makes that visible: the campaign page can show the
 * existing reservation and frame the flow as an update instead of silently
 * overwriting. RLS scopes campaign_reservations reads to the owner, so the
 * query can only ever return the signed-in supporter's row.
 *
 * A load failure is kept distinct from "no reservation" so a real outage is
 * not rendered as a fresh-reserve page.
 */

import { useCallback, useEffect, useState } from "react";
import { createClient } from "@/utils/supabase/client";

export interface MyReservation {
  id: string;
  ref: string;
  amount: number;
  tierId: string | null;
  tierName: string | null;
}

export function useMyReservation(campaignId: string | undefined): {
  reservation: MyReservation | null;
  loading: boolean;
  error: boolean;
  refresh: () => void;
} {
  const [reservation, setReservation] = useState<MyReservation | null>(null);
  const [loading, setLoading] = useState(Boolean(campaignId));
  const [error, setError] = useState(false);
  const [fetchIndex, setFetchIndex] = useState(0);

  const refresh = useCallback(() => setFetchIndex((i) => i + 1), []);

  useEffect(() => {
    setError(false);
    if (!campaignId) {
      setReservation(null);
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);
    const supabase = createClient();
    void (async () => {
      try {
        const {
          data: { user },
        } = await supabase.auth.getUser();
        if (!user) {
          if (!cancelled) setReservation(null);
          return;
        }
        const { data, error: err } = await supabase
          .from("campaign_reservations")
          .select(
            "id, reservation_ref, intended_amount, reward_tier_id, reward_tier_name_snapshot",
          )
          .eq("campaign_id", campaignId)
          .eq("supporter_id", user.id)
          .eq("status", "active")
          .maybeSingle();
        if (err) throw err;
        if (cancelled) return;
        setReservation(
          data
            ? {
                id: data.id,
                ref: data.reservation_ref,
                amount: Number(data.intended_amount),
                tierId: data.reward_tier_id,
                tierName: data.reward_tier_name_snapshot,
              }
            : null,
        );
      } catch {
        if (!cancelled) setError(true);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [campaignId, fetchIndex]);

  return { reservation, loading, error, refresh };
}
