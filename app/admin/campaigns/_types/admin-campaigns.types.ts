/**
 * Admin campaigns — shared types for the moderation list + detail pages.
 * Status/kyc pill class maps live here so the table, summary, and side panels
 * render the same idiom without a shared component.
 */

export const CAMPAIGNS_PAGE_SIZE = 50;

/** Stored lifecycle statuses (mirrors the `campaign_status` enum). */
export const CAMPAIGN_STATUSES = [
  "draft",
  "submitted",
  "active",
  "successful",
  "ended",
  "cancelled",
] as const;

export type CampaignStatus = (typeof CAMPAIGN_STATUSES)[number];

/** List views: everything vs. the submitted review queue. */
export const CAMPAIGN_VIEWS = ["all", "queue"] as const;
export type CampaignsView = (typeof CAMPAIGN_VIEWS)[number];

export interface AdminCampaignsFilters {
  search: string;
  statusFilter: CampaignStatus | "all";
  categoryFilter: string;
}

export interface AdminCampaignRow {
  id: string;
  slug: string;
  name: string;
  ownerName: string | null;
  ownerVerified: boolean;
  status: CampaignStatus;
  category: string | null;
  fundingGoal: number;
  deadline: string;
  createdAt: string;
  fundsRaised: number;
  progress: number;
}

/** Maps status data values to translation keys (values stay untouched). */
export const STATUS_LABEL_KEYS: Record<string, string> = {
  draft: "draft",
  submitted: "submitted",
  active: "active",
  successful: "successful",
  ended: "ended",
  cancelled: "cancelled",
};

/** Status pill styling — rounded-full px-3 py-1 text-xs idiom. */
export const STATUS_PILL_CLASSES: Record<CampaignStatus, string> = {
  draft: "border-border bg-surface text-muted",
  submitted: "border-amber-200 bg-amber-50 text-amber-700",
  active: "border-foreground bg-foreground text-background",
  successful: "border-green-200 bg-green-50 text-green-700",
  ended: "border-border bg-transparent text-foreground/70",
  cancelled: "border-red-200 bg-red-50 text-red-600",
};

export type OwnerKycStatus = "pending" | "verified" | "rejected" | "none";

export const KYC_PILL_CLASSES: Record<OwnerKycStatus, string> = {
  pending: "border-amber-200 bg-amber-50 text-amber-700",
  verified: "border-green-200 bg-green-50 text-green-700",
  rejected: "border-red-200 bg-red-50 text-red-600",
  none: "border-border bg-surface text-muted",
};

export interface AdminCampaignOwner {
  id: string;
  name: string;
  username: string | null;
  identityVerified: boolean;
  createdAt: string;
}

export interface AdminRewardTier {
  id: string;
  name: string;
  amountUzs: number;
  quantityLimit: number | null;
  slotsTaken: number;
}

export interface AdminCampaignUpdate {
  id: string;
  title: string;
  body: string;
  createdAt: string;
}

export interface AdminCampaignMilestone {
  id: string;
  title: string;
  completion: number;
  deadline: string;
}

export interface AdminTeamMember {
  id: string;
  name: string;
  role: string;
}

export interface AdminCampaignDetail {
  id: string;
  slug: string;
  name: string;
  status: CampaignStatus;
  category: string | null;
  tags: string[];
  fundingGoal: number;
  deadline: string;
  createdAt: string;
  shortDescription: string;
  fullDescription: string | null;
  owner: AdminCampaignOwner | null;
  rewardTiers: AdminRewardTier[];
  updates: AdminCampaignUpdate[];
  milestones: AdminCampaignMilestone[];
  teamMembers: AdminTeamMember[];
  fundsRaised: number;
  backersCount: number;
  progress: number;
  /** Computed at fetch time (render must stay pure). */
  daysLeft: number;
  kycStatus: OwnerKycStatus;
  /** Admin-provisioned private Telegram channel; null until one is set. */
  telegramLink: string | null;
}
