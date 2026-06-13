/**
 * Supporter referral data — the logged-in user's referrals from Supabase (E2.12).
 *
 * Reads the `referrals` table (RLS: referrals_read scopes to referrer_id), maps
 * rows to the card shape, and derives the headline stats (count, credited,
 * pending) rather than storing them. The referral *code* is not modelled in the
 * schema — it's derived deterministically from the profile so the displayed and
 * shared links always match. Crediting itself stays a backend concern (E3); this
 * is a read-only view of referrals already attributed.
 */

import { useEffect, useState } from "react";
import { createClient } from "@/utils/supabase/client";
import type {
  ReferralData,
  Referral,
  ReferralStatus,
} from "../_types/referral.types";

const STATUS_DISPLAY: Record<string, ReferralStatus> = {
  credited: "Credited",
  pending: "Pending",
};

type ReferralRow = {
  id: string;
  referred_name: string | null;
  joined_date: string;
  pledged_amount: number;
  credited_amount: number;
  status: string;
};

/** Deterministic referral code from the supporter's name (id as fallback). */
function deriveReferralCode(name: string | null, userId: string): string {
  const first = (name ?? "")
    .trim()
    .split(/\s+/)[0]
    ?.replace(/[^a-zA-Z0-9]/g, "")
    .toUpperCase();
  const base =
    first && first.length >= 2
      ? first
      : userId.replace(/-/g, "").slice(0, 8).toUpperCase();
  return `${base}1F`;
}

export function useReferralData(): {
  data: ReferralData | null;
  loading: boolean;
} {
  const [data, setData] = useState<ReferralData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const supabase = createClient();
    let active = true;
    (async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        if (active) setLoading(false);
        return;
      }

      const [{ data: profile }, { data: rows }] = await Promise.all([
        supabase
          .from("profiles")
          .select("name")
          .eq("id", user.id)
          .maybeSingle(),
        supabase
          .from("referrals")
          .select(
            "id, referred_name, joined_date, pledged_amount, credited_amount, status",
          )
          .eq("referrer_id", user.id)
          .order("joined_date", { ascending: false }),
      ]);

      const referrals: Referral[] = ((rows ?? []) as ReferralRow[]).map(
        (r) => ({
          id: r.id,
          name: r.referred_name ?? "—",
          joinedDate: r.joined_date,
          pledgedUZS: Number(r.pledged_amount),
          creditUZS: Number(r.credited_amount),
          status: STATUS_DISPLAY[r.status] ?? "Pending",
        }),
      );

      const sumWhere = (s: ReferralStatus) =>
        referrals
          .filter((r) => r.status === s)
          .reduce((t, r) => t + r.creditUZS, 0);

      if (active) {
        setData({
          referralCode: deriveReferralCode(profile?.name ?? null, user.id),
          referralsCount: referrals.length,
          creditEarnedUZS: sumWhere("Credited"),
          pendingCreditUZS: sumWhere("Pending"),
          referrals,
        });
        setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  return { data, loading };
}
