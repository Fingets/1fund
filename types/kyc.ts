import type { Tables } from "./database.types";
export type KycSubmission = Omit<Tables<"kyc_submissions">, "checklist"> & {
  checklist: Record<string, boolean>;
};
export type KycRevocation = {
  id: string;
  created_at: string;
  reason: string | null;
};

export type KycReviewChecklist = {
  method: "video_call" | "in_person" | "";
  document_valid: boolean;
  name_matches: boolean;
  person_matches: boolean;
  company_authority_verified: boolean;
};

export type FounderKycInput = {
  legal_name: string;
  company_name: string | null;
  company_number: string | null;
  document_ids: string[];
  consent: boolean;
  consent_version: string;
};
