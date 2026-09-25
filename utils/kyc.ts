import type { FounderKycInput, KycReviewChecklist } from "@/types/kyc";

export const KYC_CONSENT_VERSION = "manual-kyc-v1";
export const MAX_KYC_SUBMISSION_DOCUMENTS = 4;
export const KYC_ERROR_KEYS: Record<string, string> = {
  kyc_consent_required: "consentRequired",
  kyc_invalid_details: "invalidDetails",
  kyc_documents_required: "documentsRequired",
  kyc_identity_required: "identityRequired",
  kyc_company_document_required: "companyDocumentRequired",
  kyc_document_missing: "documentMissing",
  kyc_request_locked: "requestLocked",
  kyc_email_required: "emailRequired",
  kyc_founder_required: "founderRequired",
  kyc_stale_review: "staleReview",
  kyc_checklist_required: "checklistRequired",
  kyc_reason_required: "reasonRequired",
  kyc_reviewer_required: "reviewerRequired",
  kyc_account_inactive: "accountInactive",
  kyc_submission_missing: "submissionMissing",
};

export function kycErrorKey(error: unknown): string {
  const message = error instanceof Error ? error.message : "";
  return KYC_ERROR_KEYS[message] ?? "failed";
}

export function validateFounderKyc(input: FounderKycInput): string | null {
  if (!input.consent || input.consent_version !== KYC_CONSENT_VERSION)
    return "consentRequired";
  if (
    input.legal_name.trim().length < 2 ||
    input.legal_name.trim().length > 200 ||
    Boolean(input.company_name) !== Boolean(input.company_number) ||
    (input.company_name &&
      (input.company_name.trim().length < 2 ||
        input.company_name.length > 200)) ||
    (input.company_number &&
      (input.company_number.trim().length < 2 ||
        input.company_number.length > 80))
  )
    return "invalidDetails";
  if (
    input.document_ids.length < 1 ||
    input.document_ids.length > MAX_KYC_SUBMISSION_DOCUMENTS ||
    new Set(input.document_ids).size !== input.document_ids.length
  )
    return "documentsRequired";
  return null;
}

export function isKycChecklistComplete(
  checks: KycReviewChecklist,
  company: boolean,
): boolean {
  return (
    (checks.method === "video_call" || checks.method === "in_person") &&
    checks.document_valid &&
    checks.name_matches &&
    checks.person_matches &&
    (!company || checks.company_authority_verified)
  );
}
