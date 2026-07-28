/**
 * Admin users management — page-private types.
 *
 * Role/status values are DB enum data (`user_role` / `account_status`) — they
 * stay raw in state and are translated for display only via key-maps with raw
 * fallback (see users-table.tsx / user-detail-drawer.tsx).
 */

/** Server page size — one `.range()` window per fetch (under the API row cap). */
export const USERS_PAGE_SIZE = 50;

export type AdminAccountStatus = "active" | "suspended";

export type RoleFilter = "all" | "founder" | "supporter" | "admin";
export type StatusFilter = "all" | AdminAccountStatus;

export interface AdminUsersFilters {
  search: string;
  roleFilter: RoleFilter;
  statusFilter: StatusFilter;
}

/** One row of the users table (profiles row + admin-RPC email). */
export interface AdminUserRow {
  id: string;
  /** Raw `user_role` enum value ("founder" | "supporter" | "admin"). */
  role: string;
  /** Raw `account_status` enum value ("active" | "suspended" | ...). */
  status: string;
  name: string;
  username: string | null;
  createdAt: string;
  identityVerified: boolean;
  /** From auth.users via the admin_user_emails RPC; null if unavailable. */
  email: string | null;
}

/** KYC summary shown in the detail drawer (admins read all rows via RLS). */
export interface KycSummary {
  /** Raw `kyc_status` enum value ("pending" | "verified" | "rejected"). */
  status: string;
  documentsSubmitted: boolean;
  submittedAt: string | null;
  verifiedAt: string | null;
  rejectedReason: string | null;
}

/** Lazily fetched drawer extras (full-profile fields + KYC + quick counts). */
export interface UserDetailExtras {
  bio: string | null;
  location: string | null;
  phone: string | null;
  website: string | null;
  /** null = the user never opened a KYC request. */
  kyc: KycSummary | null;
  campaignsCount: number;
  /** Count of the user's campaign_reservations (reserved interest; no-payment launch). */
  reservationsCount: number;
}
