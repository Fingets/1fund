import { toKycStatus, type KycRow } from "./kyc-service";
import { toKycDocument, type KycDocumentRow } from "./kyc-document-service";
import type {
  FounderKycInput,
  KycReviewChecklist,
  KycSubmission,
  KycRevocation,
} from "@/types/kyc";

async function request<T>(path: string, body?: object): Promise<T> {
  const response = await fetch(path, {
    cache: "no-store",
    ...(body
      ? {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        }
      : {}),
  });
  const data = await response.json();
  if (!response.ok)
    throw new Error(
      typeof data.error === "string" ? data.error : "kyc_request_failed",
    );
  return data as T;
}

export async function getFounderVerification() {
  const data = await request<{
    kyc: KycRow | null;
    documents: KycDocumentRow[];
    submissions: KycSubmission[];
    revocations: KycRevocation[];
    uploadsAvailable: boolean;
  }>("/api/kyc");
  return {
    ...data,
    kyc: toKycStatus(data.kyc),
    documents: data.documents.map(toKycDocument),
  };
}
export async function getReviewSubmission(id: string) {
  const data = await request<{
    submission: KycSubmission;
    revocations: KycRevocation[];
    documents: KycDocumentRow[];
  }>(`/api/kyc?submission=${encodeURIComponent(id)}`);
  return { ...data, documents: data.documents.map(toKycDocument) };
}
export const submitFounderKyc = (payload: FounderKycInput) =>
  request("/api/kyc", { action: "submit", payload });
export const reviewFounderKyc = (
  submissionId: string,
  decision: "verified" | "rejected",
  checklist: KycReviewChecklist,
  reason: string | null,
) =>
  request("/api/kyc", {
    action: "review",
    submissionId,
    decision,
    checklist,
    reason,
  });
export const revokeFounderKyc = (
  profileId: string,
  expectedRef: string | null,
  reason: string,
) => request("/api/kyc", { action: "revoke", profileId, expectedRef, reason });
