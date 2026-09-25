/**
 * Founder verification summary protected by PostgreSQL RLS.
 *
 * Reads use the existing kyc_read RLS (select where auth.uid() = profile_id).
 * Mutations use founder-kyc-service and the guarded submission/review API.
 * Only a successful read with no row maps to not-started.
 */

import { createClient } from "@/utils/backend/client";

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

/** Not-started default: the authenticated founder has no verification row yet. */
export const NOT_STARTED: KycStatus = {
  status: "pending",
  documentsSubmitted: false,
  identityVerified: false,
  addressVerified: false,
  accredited: false,
  verifiedAt: null,
  rejectedReason: null,
};

export type KycRow = {
  status: string;
  documents_submitted: boolean;
  identity_verified: boolean;
  address_verified: boolean;
  accredited: boolean;
  verified_at: string | null;
  rejected_reason: string | null;
};

export function toKycStatus(r: KycRow | null | undefined): KycStatus {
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
  const backend = createClient();
  const {
    data: { user },
  } = await backend.auth.getUser();
  if (!user) throw new Error("Session unavailable");

  const { data, error } = await backend
    .from("kyc_verifications")
    .select(
      "status, documents_submitted, identity_verified, address_verified, accredited, verified_at, rejected_reason",
    )
    .eq("profile_id", user.id)
    .maybeSingle();
  if (error) throw error;
  return toKycStatus(data as KycRow | null);
}
