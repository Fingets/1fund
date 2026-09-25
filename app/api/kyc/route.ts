import { IDENTITY_VERIFICATION_ENABLED } from "@/constants/features";
import { z } from "zod";
import {
  requireSameOrigin,
  StorageError,
  withStorageActor,
} from "@/lib/storage/database";
import { kycStorage } from "@/lib/storage/kyc";
import { KYC_ERROR_KEYS } from "@/utils/kyc";

export const runtime = "nodejs";
const headers = { "Cache-Control": "private, no-store", Vary: "Cookie" };
const uuid = z.string().uuid();
const reason = z.string().trim().min(1).max(1000);
const input = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("submit"),
    payload: z.object({
      legal_name: z.string().trim().min(2).max(200),
      company_name: z.string().trim().min(2).max(200).nullable(),
      company_number: z.string().trim().min(2).max(80).nullable(),
      document_ids: z.array(uuid).min(1).max(4),
      consent: z.literal(true),
      consent_version: z.literal("manual-kyc-v1"),
    }),
  }),
  z.object({
    action: z.literal("review"),
    submissionId: uuid,
    decision: z.enum(["verified", "rejected"]),
    checklist: z.object({
      method: z.enum(["video_call", "in_person", ""]),
      document_valid: z.boolean(),
      name_matches: z.boolean(),
      person_matches: z.boolean(),
      company_authority_verified: z.boolean(),
    }),
    reason: reason.nullable(),
  }),
  z.object({
    action: z.literal("revoke"),
    profileId: uuid,
    expectedRef: z.string().max(200).nullable(),
    reason,
  }),
]);

function failure(error: unknown) {
  if (error instanceof StorageError)
    return Response.json(
      { error: "kyc_request_failed" },
      { status: error.status, headers },
    );
  const code = error instanceof Error ? error.message : "";
  const known = Object.hasOwn(KYC_ERROR_KEYS, code);
  return Response.json(
    { error: known ? code : "kyc_request_failed" },
    {
      status: known ? (code === "kyc_stale_review" ? 409 : 400) : 500,
      headers,
    },
  );
}

export async function GET(request: Request) {
  if (!IDENTITY_VERIFICATION_ENABLED)
    return Response.json(
      { error: "not_found" },
      { status: 404, headers: { "Cache-Control": "private, no-store" } },
    );
  try {
    const submissionId = new URL(request.url).searchParams.get("submission");
    if (submissionId && !uuid.safeParse(submissionId).success)
      throw new StorageError("Invalid submission", 400);
    const result = await withStorageActor(request, async (db, userId) => {
      if (submissionId) {
        const { rows } = await db.query(
          "select * from public.kyc_submissions where id=$1",
          [submissionId],
        );
        if (!rows.length) throw new StorageError("Submission not found", 404);
        const docs = await db.query(
          "select * from public.kyc_documents where id=any($1::uuid[]) order by created_at",
          [rows[0].document_ids],
        );
        const revocations = await db.query(
          "select id,created_at,details->>'reason' as reason from public.verification_provider_events where profile_id=$1 and provider_ref=$2 and details->>'decision'='revoked' order by created_at desc",
          [rows[0].profile_id, submissionId],
        );
        return {
          submission: rows[0],
          documents: docs.rows,
          revocations: revocations.rows,
        };
      }
      // One transaction/identity: these queries are deliberately sequential on a pg client.
      const kyc = await db.query(
        "select * from public.kyc_verifications where profile_id=$1",
        [userId],
      );
      const docs = await db.query(
        "select * from public.kyc_documents where profile_id=$1 order by created_at desc",
        [userId],
      );
      const submissions = await db.query(
        "select * from public.kyc_submissions where profile_id=$1 order by submitted_at desc",
        [userId],
      );
      const revocations = await db.query(
        "select id,created_at,details->>'reason' as reason from public.verification_provider_events where profile_id=$1 and details->>'decision'='revoked' order by created_at desc",
        [userId],
      );
      let uploadsAvailable = false;
      try {
        kycStorage();
        uploadsAvailable = true;
      } catch {
        /* Fail closed without provider details. */
      }
      return {
        kyc: kyc.rows[0] ?? null,
        documents: docs.rows,
        submissions: submissions.rows,
        revocations: revocations.rows,
        uploadsAvailable,
      };
    });
    return Response.json(result, { headers });
  } catch (error) {
    return failure(error);
  }
}

export async function POST(request: Request) {
  if (!IDENTITY_VERIFICATION_ENABLED)
    return Response.json(
      { error: "not_found" },
      { status: 404, headers: { "Cache-Control": "private, no-store" } },
    );
  try {
    requireSameOrigin(request);
    const text = await request.text();
    if (new TextEncoder().encode(text).length > 16_384)
      throw new StorageError("Request too large", 413);
    const parsed = input.safeParse(JSON.parse(text));
    if (!parsed.success) throw new StorageError("Invalid request", 400);
    const body = parsed.data;
    const result = await withStorageActor(request, async (db) => {
      if (body.action === "submit") {
        return (
          await db.query("select * from public.submit_founder_kyc($1::jsonb)", [
            JSON.stringify(body.payload),
          ])
        ).rows[0];
      }
      if (body.action === "review") {
        return (
          await db.query(
            "select * from public.review_founder_kyc($1::uuid,$2,$3::jsonb,$4)",
            [
              body.submissionId,
              body.decision,
              JSON.stringify(body.checklist),
              body.reason,
            ],
          )
        ).rows[0];
      }
      await db.query("select public.revoke_founder_kyc($1::uuid,$2,$3)", [
        body.profileId,
        body.expectedRef,
        body.reason,
      ]);
      return { ok: true };
    });
    return Response.json(result, { headers });
  } catch (error) {
    if (error instanceof SyntaxError)
      return Response.json(
        { error: "kyc_invalid_details" },
        { status: 400, headers },
      );
    return failure(error);
  }
}
