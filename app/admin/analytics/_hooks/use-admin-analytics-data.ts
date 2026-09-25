/**
 * Platform analytics — seven is_admin-guarded SECURITY DEFINER RPCs fetched in
 * one Promise.all from the browser client. Changing the date-range preset or
 * bucket size re-runs the whole batch; presets map to a `p_from` date (fixed
 * "2020-01-01" floor for allTime) and `p_to` is always today.
 */

"use client";

import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { createClient } from "@/utils/backend/client";
import {
  PAYMENTS_ENABLED,
  IDENTITY_VERIFICATION_ENABLED,
} from "@/constants/features";
import type {
  BucketSize,
  CampaignSuccess,
  CategoryBreakdownRow,
  KycFunnelData,
  RangePreset,
  SignupsPoint,
  TimeseriesPoint,
  TopBackerRow,
  TopCampaignRow,
} from "../_types/admin-analytics.types";

const EMPTY_SUCCESS: CampaignSuccess = {
  byStatus: {},
  settled: 0,
  successful: 0,
  successRatePct: 0,
};

const EMPTY_FUNNEL: KycFunnelData = {
  users: 0,
  submitted: 0,
  pending: 0,
  verified: 0,
  rejected: 0,
};

/** Preset → inclusive `p_from` ISO date (UTC). */
function fromDateFor(range: RangePreset, today: Date): string {
  if (range === "allTime") return "2020-01-01";
  const d = new Date(today);
  if (range === "last30d") d.setUTCDate(d.getUTCDate() - 29);
  else if (range === "last90d") d.setUTCDate(d.getUTCDate() - 89);
  else d.setUTCMonth(0, 1); // thisYear → January 1st
  return d.toISOString().slice(0, 10);
}

export function useAdminAnalyticsData() {
  const t = useTranslations("adminAnalytics");
  // Latest `t` for the fetch effect without making it a reactive dependency —
  // next-intl's t is not guaranteed stable across renders (see hooks/use-kyc.ts).
  const tRef = useRef(t);
  tRef.current = t;
  const [range, setRange] = useState<RangePreset>("last30d");
  const [bucket, setBucket] = useState<BucketSize>("day");
  const [loading, setLoading] = useState(true);
  const [series, setSeries] = useState<TimeseriesPoint[]>([]);
  const [signups, setSignups] = useState<SignupsPoint[]>([]);
  const [success, setSuccess] = useState<CampaignSuccess>(EMPTY_SUCCESS);
  const [categories, setCategories] = useState<CategoryBreakdownRow[]>([]);
  const [funnel, setFunnel] = useState<KycFunnelData>(EMPTY_FUNNEL);
  const [topCampaigns, setTopCampaigns] = useState<TopCampaignRow[]>([]);
  const [topBackers, setTopBackers] = useState<TopBackerRow[]>([]);

  useEffect(() => {
    const backend = createClient();
    let active = true;
    setLoading(true);
    (async () => {
      try {
        const today = new Date();
        const pFrom = fromDateFor(range, today);
        const pTo = today.toISOString().slice(0, 10);
        // Money analytics RPCs are skipped for the no-payment launch — their
        // charts are hidden and nothing writes pledges, so the queries would
        // only burn round-trips to return zeros.
        const skipped = { data: null, error: null };
        const [
          seriesRes,
          signupsRes,
          successRes,
          categoriesRes,
          funnelRes,
          campaignsRes,
          backersRes,
        ] = await Promise.all([
          PAYMENTS_ENABLED
            ? backend.rpc("admin_analytics_timeseries", {
                p_metric: "pledged_amount",
                p_from: pFrom,
                p_to: pTo,
                p_bucket: bucket,
              })
            : skipped,
          backend.rpc("admin_analytics_signups_by_role", {
            p_from: pFrom,
            p_to: pTo,
            p_bucket: bucket,
          }),
          backend.rpc("admin_analytics_campaign_success"),
          PAYMENTS_ENABLED
            ? backend.rpc("admin_analytics_category_breakdown")
            : skipped,
          IDENTITY_VERIFICATION_ENABLED
            ? backend.rpc("admin_analytics_kyc_funnel")
            : skipped,
          PAYMENTS_ENABLED
            ? backend.rpc("admin_analytics_top_campaigns", { p_limit: 10 })
            : skipped,
          PAYMENTS_ENABLED
            ? backend.rpc("admin_analytics_top_backers", { p_limit: 10 })
            : skipped,
        ]);
        const firstError = [
          seriesRes.error,
          signupsRes.error,
          successRes.error,
          categoriesRes.error,
          funnelRes.error,
          campaignsRes.error,
          backersRes.error,
        ].find(Boolean);
        if (firstError) throw firstError;

        if (!active) return;
        setSeries(seriesRes.data ?? []);
        setSignups(signupsRes.data ?? []);
        setSuccess(
          (successRes.data as CampaignSuccess | null) ?? EMPTY_SUCCESS,
        );
        setCategories(categoriesRes.data ?? []);
        setFunnel((funnelRes.data as KycFunnelData | null) ?? EMPTY_FUNNEL);
        setTopCampaigns(campaignsRes.data ?? []);
        setTopBackers(backersRes.data ?? []);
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
  }, [range, bucket]);

  return {
    loading,
    series,
    signups,
    success,
    categories,
    funnel,
    topCampaigns,
    topBackers,
    range,
    setRange,
    bucket,
    setBucket,
  };
}
