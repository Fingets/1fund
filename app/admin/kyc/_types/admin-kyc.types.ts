/**
 * Admin KYC review queue — page-private types.
 *
 * The queue reads kyc_verifications joined to the applicant's profile (the
 * kyc_admin_read RLS policy opens the table to signed-in admins); rows are
 * typed locally and cast through unknown at the fetch site, like the other
 * feature hooks.
 */

/** Tab values double as the stored kyc_status enum values. */
export const KYC_TABS = ["pending", "verified", "rejected"] as const;

export type KycQueueTab = (typeof KYC_TABS)[number];

export const KYC_PAGE_SIZE = 50;

/** Applicant profile embedded via the kyc_verifications.profile_id FK. */
export interface KycApplicantProfile {
  name: string;
  username: string | null;
  role: string;
  avatar_url: string | null;
  created_at: string;
}

export interface KycQueueRow {
  id: string;
  profile_id: string;
  provider_ref: string | null;
  status: KycQueueTab;
  documents_submitted: boolean;
  identity_verified: boolean;
  address_verified: boolean;
  submitted_at: string | null;
  verified_at: string | null;
  rejected_reason: string | null;
  profiles: KycApplicantProfile | null;
}

export type KycTabCounts = Record<KycQueueTab, number>;

export const EMPTY_TAB_COUNTS: KycTabCounts = {
  pending: 0,
  verified: 0,
  rejected: 0,
};

/**
 * Status pill classes (the app's inline badge idiom): pending = amber,
 * verified = green, rejected = red.
 */
export const KYC_STATUS_BADGE_CLASSES: Record<KycQueueTab, string> = {
  pending: "border-amber-500/30 bg-amber-500/10 text-amber-600",
  verified: "border-green-500/20 bg-green-500/10 text-green-600",
  rejected: "border-red-500/50 bg-red-500/10 text-red-600",
};
