import { createClient } from "@/utils/supabase/client";

/**
 * Admin MFA (TOTP) service — thin client-side wrappers over `supabase.auth.mfa`
 * used by the admin shell's AAL2 gate (components/ui/admin-mfa-gate.tsx).
 *
 * Enforcement model: like the shell's role check this is a UX gate, but the
 * assurance level is real — GoTrue refuses `mfa.verify` with a wrong code and
 * the session genuinely carries aal1 vs aal2. The DB backstop today remains
 * `is_admin()` RLS; requiring aal2 inside RLS/RPCs is a future hardening
 * (see docs/PRODUCTION-RUNBOOK.md, "Admin MFA").
 */

/**
 * Build-time flag: set `NEXT_PUBLIC_ADMIN_MFA_REQUIRED=true` in production
 * (and staging) to require TOTP for the admin back office. Any other value —
 * including unset — disables the gate so local dev is never locked out.
 * `NEXT_PUBLIC_*` vars are inlined at build time; changing it on Vercel
 * requires a redeploy.
 */
export const ADMIN_MFA_REQUIRED =
  process.env.NEXT_PUBLIC_ADMIN_MFA_REQUIRED === "true";

export type AssuranceLevel = "aal1" | "aal2";

export type TotpFactorInfo = {
  id: string;
  friendlyName: string | null;
};

export type TotpEnrollment = {
  factorId: string;
  /** SVG data URI — usable directly as an `<img src>`. */
  qrCode: string;
  /** Manual-entry fallback secret (shown when the QR can't be scanned). */
  secret: string;
};

/** GoTrue types levels as `'aal1' | 'aal2' | (string & {})`; narrow safely. */
function toAssuranceLevel(level: string | null): AssuranceLevel | null {
  return level === "aal1" || level === "aal2" ? level : null;
}

/** Current vs required assurance level of the live session. */
export async function getAssuranceLevel(): Promise<{
  currentLevel: AssuranceLevel | null;
  nextLevel: AssuranceLevel | null;
}> {
  const supabase = createClient();
  const { data, error } =
    await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
  if (error) throw error;
  return {
    currentLevel: toAssuranceLevel(data.currentLevel),
    nextLevel: toAssuranceLevel(data.nextLevel),
  };
}

/** Verified TOTP factors on the signed-in user (empty = needs enrollment). */
export async function listTotpFactors(): Promise<TotpFactorInfo[]> {
  const supabase = createClient();
  const { data, error } = await supabase.auth.mfa.listFactors();
  if (error) throw error;
  // data.totp is already verified-only in supabase-js; the filter is
  // defense-in-depth against that contract changing.
  return data.totp
    .filter((factor) => factor.status === "verified")
    .map((factor) => ({
      id: factor.id,
      friendlyName: factor.friendly_name ?? null,
    }));
}

/**
 * Start TOTP enrollment: returns the factor id plus the QR data URI and the
 * manual secret. Stale unverified TOTP factors (abandoned earlier attempts)
 * are unenrolled first — they would otherwise fail GoTrue's friendly-name
 * uniqueness check on re-enroll.
 */
export async function enrollTotp(): Promise<TotpEnrollment> {
  const supabase = createClient();

  const { data: existing, error: listError } =
    await supabase.auth.mfa.listFactors();
  if (listError) throw listError;
  const stale = existing.all.filter(
    (factor) => factor.factor_type === "totp" && factor.status === "unverified",
  );
  for (const factor of stale) {
    const { error: unenrollError } = await supabase.auth.mfa.unenroll({
      factorId: factor.id,
    });
    if (unenrollError) throw unenrollError;
  }

  const { data, error } = await supabase.auth.mfa.enroll({
    factorType: "totp",
    friendlyName: "1fund admin",
  });
  if (error) throw error;
  if (!data?.totp) throw new Error("TOTP enrollment returned no factor data");
  return {
    factorId: data.id,
    qrCode: data.totp.qr_code,
    secret: data.totp.secret,
  };
}

/**
 * Complete a TOTP challenge (both the login-time step-up and the enrollment
 * verification): creates a challenge for the factor and verifies the 6-digit
 * code in one call. On success the session is upgraded to AAL2. Throws on a
 * wrong or expired code — callers show retry copy.
 */
export async function challengeAndVerify(
  factorId: string,
  code: string,
): Promise<void> {
  const supabase = createClient();
  const { data, error } = await supabase.auth.mfa.challengeAndVerify({
    factorId,
    code,
  });
  if (error) throw error;
  if (!data) throw new Error("MFA verification returned no session");
}

/**
 * Remove a TOTP factor. GoTrue only allows unenrolling a *verified* factor
 * from an AAL2 session; lost-authenticator recovery goes through the
 * service-role admin API / dashboard instead (see the runbook).
 */
export async function unenrollTotp(factorId: string): Promise<void> {
  const supabase = createClient();
  const { error } = await supabase.auth.mfa.unenroll({ factorId });
  if (error) throw error;
}
