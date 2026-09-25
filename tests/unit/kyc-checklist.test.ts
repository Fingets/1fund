import { expect, test } from "vitest";
import {
  isKycChecklistComplete,
  validateFounderKyc,
  kycErrorKey,
} from "@/utils/kyc";
const checks = {
  method: "video_call" as const,
  document_valid: true,
  name_matches: true,
  person_matches: true,
  company_authority_verified: false,
};
test("company review adds an authority check; an upload alone is never a live identity match", () => {
  expect(isKycChecklistComplete(checks, false)).toBe(true);
  expect(isKycChecklistComplete(checks, true)).toBe(false);
  expect(isKycChecklistComplete({ ...checks, method: "" }, false)).toBe(false);
  expect(
    isKycChecklistComplete({ ...checks, person_matches: false }, false),
  ).toBe(false);
  expect(
    isKycChecklistComplete(
      { ...checks, method: "in_person", company_authority_verified: true },
      true,
    ),
  ).toBe(true);
});
test("founder validation requires consent, paired company details and unique evidence", () => {
  const input = {
    legal_name: "Legal Name",
    company_name: null,
    company_number: null,
    consent: true,
    consent_version: "manual-kyc-v1",
    document_ids: ["doc"],
  };
  expect(validateFounderKyc(input)).toBe(null);
  expect(validateFounderKyc({ ...input, consent: false })).toBe(
    "consentRequired",
  );
  expect(validateFounderKyc({ ...input, company_name: "Company" })).toBe(
    "invalidDetails",
  );
  expect(validateFounderKyc({ ...input, document_ids: ["doc", "doc"] })).toBe(
    "documentsRequired",
  );
  expect(kycErrorKey(new Error("private SQL details"))).toBe("failed");
});
