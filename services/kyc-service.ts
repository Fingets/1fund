/**
 * KYC verification — read + submit (E2.13).
 *
 * Reads use the existing kyc_read RLS (select where auth.uid() = profile_id).
 * The table has NO client write policy by design ("users can't self-verify"),
 * so submitting goes through the SECURITY DEFINER `submit_kyc` RPC
 * (migration 0004): it upserts only the submission fields (status -> pending,
 * documents_submitted, submitted_at) and can never set the verifier-controlled
 * flags. handle_new_user creates no kyc row, so a "no row" read maps to the
 * truthful not-started default rather than the old hardcoded "verified" mock.
 */

import { createClient } from "@/utils/supabase/client";

export type KycStatusValue = "pending" | "verified" | "rejected";

export interface KycStatus {
  status: KycStatusValue;
  documentsSubmitted: boolean;
  identityVerified: boolean;
  addressVerified: boolean;
  accredited: boolean;
  verifiedAt: string | null;
  /** Reviewer-entered reason when status is rejected; null otherwise. */
  rejectedReason: string | null;
}

/** Not-started default: no row yet (or unauthenticated / read failure). */
export const NOT_STARTED: KycStatus = {
  status: "pending",
  documentsSubmitted: false,
  identityVerified: false,
  addressVerified: false,
  accredited: false,
  verifiedAt: null,
  rejectedReason: null,
};

type KycRow = {
  status: string;
  documents_submitted: boolean;
  identity_verified: boolean;
  address_verified: boolean;
  accredited: boolean;
  verified_at: string | null;
  rejected_reason: string | null;
};

function toKycStatus(r: KycRow | null | undefined): KycStatus {
  if (!r) return { ...NOT_STARTED };
  return {
    status: r.status as KycStatusValue,
    documentsSubmitted: r.documents_submitted,
    identityVerified: r.identity_verified,
    addressVerified: r.address_verified,
    accredited: r.accredited,
    verifiedAt: r.verified_at,
    rejectedReason: r.rejected_reason,
  };
}

/** The signed-in user's KYC status; not-started (pending/all-false) if no row. */
export async function getMyKyc(): Promise<KycStatus> {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ...NOT_STARTED };

  const { data, error } = await supabase
    .from("kyc_verifications")
    .select(
      "status, documents_submitted, identity_verified, address_verified, accredited, verified_at, rejected_reason",
    )
    .eq("profile_id", user.id)
    .maybeSingle();
  if (error) throw error;
  return toKycStatus(data as KycRow | null);
}

/** Submit (or idempotently re-submit) the verification request via submit_kyc. */
export async function submitMyKyc(): Promise<KycStatus> {
  const supabase = createClient();
  const { data, error } = await supabase.rpc("submit_kyc");
  if (error) throw error;
  const row = (Array.isArray(data) ? data[0] : data) as KycRow | null;
  return toKycStatus(row);
}
