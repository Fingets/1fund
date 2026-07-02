/**
 * Shapes of the admin_get_overview_stats() jsonb payload (migration 0014).
 * The RPC is the single round-trip powering the whole overview page.
 */

export interface OverviewUsers {
  total: number;
  founders: number;
  supporters: number;
  suspended: number;
  new30d: number;
}

export interface OverviewPledges {
  totalCount: number;
  totalAmount: number;
  count30d: number;
  amount30d: number;
}

export interface PledgesDailyPoint {
  day: string; // ISO date
  amount: number;
  count: number;
}

export interface RecentPledge {
  id: string;
  amount: number;
  pledgedAt: string;
  backerName: string;
  campaignName: string;
  campaignSlug: string;
}

export interface RecentCampaign {
  id: string;
  name: string;
  slug: string;
  status: string;
  createdAt: string;
  ownerName: string;
}

export interface OverviewStats {
  users: OverviewUsers;
  /** Stored campaign status -> count (statuses with zero rows are absent). */
  campaigns: Record<string, number>;
  pledges: OverviewPledges;
  kycPending: number;
  pledgesDaily: PledgesDailyPoint[];
  recentPledges: RecentPledge[];
  recentCampaigns: RecentCampaign[];
}

export const EMPTY_OVERVIEW: OverviewStats = {
  users: { total: 0, founders: 0, supporters: 0, suspended: 0, new30d: 0 },
  campaigns: {},
  pledges: { totalCount: 0, totalAmount: 0, count30d: 0, amount30d: 0 },
  kycPending: 0,
  pledgesDaily: [],
  recentPledges: [],
  recentCampaigns: [],
};
