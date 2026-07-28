/**
 * Platform analytics page — control state plus the row/jsonb shapes returned
 * by the seven `admin_analytics_*` SECURITY DEFINER RPCs (is_admin-guarded).
 */

/** Date-range preset for the timeseries RPCs; maps to a `p_from` date. */
export type RangePreset = "last30d" | "last90d" | "thisYear" | "allTime";

/** Timeseries bucket size (`p_bucket`). */
export type BucketSize = "day" | "week" | "month";

/** `admin_analytics_timeseries` — sparse: buckets with no activity are absent. */
export type TimeseriesPoint = {
  bucket_start: string;
  value: number;
};

/** `admin_analytics_signups_by_role` */
export type SignupsPoint = {
  bucket_start: string;
  founders: number;
  supporters: number;
};

/** `admin_analytics_campaign_success` (jsonb) */
export type CampaignSuccess = {
  /** Lifecycle status → campaign count; statuses with no campaigns may be absent. */
  byStatus: Record<string, number | undefined>;
  settled: number;
  successful: number;
  successRatePct: number;
};

/** `admin_analytics_category_breakdown` — `category` is "uncategorized" for null. */
export type CategoryBreakdownRow = {
  category: string;
  campaigns: number;
  pledged: number;
};

/** `admin_analytics_kyc_funnel` (jsonb) */
export type KycFunnelData = {
  users: number;
  submitted: number;
  pending: number;
  verified: number;
  rejected: number;
};

/** `admin_analytics_top_campaigns` */
export type TopCampaignRow = {
  campaign_id: string;
  name: string;
  slug: string;
  status: string;
  funds_raised: number;
  backers_count: number;
  progress: number;
};

/** `admin_analytics_top_backers` */
export type TopBackerRow = {
  backer_id: string;
  name: string;
  total_pledged: number;
  pledge_count: number;
};
