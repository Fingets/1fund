/**
 * Admin profile (account + platform settings) — page-private types.
 *
 * platform_settings rows are key→jsonb pairs; the two whitelisted keys are
 * typed by services/admin-campaigns-service (PlatformSettingKey). Values are
 * parsed defensively on read; the admin_update_setting RPC re-validates every
 * write (boolean gate, 0–0.5 fee rate) and audit-logs the change.
 */

/** Percent bounds shown to the admin — maps to the RPC's 0–0.5 rate bounds. */
export const FEE_PERCENT_MIN = 0;
export const FEE_PERCENT_MAX = 50;

/** The signed-in admin's own account, shown on the profile page. */
export interface AdminProfile {
  name: string | null;
  email: string | null;
  avatarUrl: string | null;
  /** profiles.status — the shell signs out anything but "active". */
  status: string;
  /** Better Auth twoFactorEnabled: an authenticator is enrolled. */
  twoFactorEnabled: boolean;
  /** profiles.created_at (ISO). */
  memberSince: string | null;
}

/** Parsed settings state exposed by use-admin-settings-data. */
export interface AdminSettingsState {
  /** review_gate_enabled — ON: new campaigns wait in the review queue. */
  gateEnabled: boolean;
  /** platform_fee_rate as the stored fraction (0.07 = 7%). */
  feeRate: number;
  gateUpdatedAt: string | null;
  feeUpdatedAt: string | null;
}
