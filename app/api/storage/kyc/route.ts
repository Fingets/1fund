import { IDENTITY_VERIFICATION_ENABLED } from "@/constants/features";
import { randomUUID } from "node:crypto";
import {
  PutObjectCommand,
  GetObjectCommand,
  HeadObjectCommand,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { z } from "zod";
import { kycStorage } from "@/lib/storage/kyc";
import {
  requireSameOrigin,
  StorageError,
  storageFailure,
  withStorageActor,
} from "@/lib/storage/database";

export const runtime = "nodejs";
const input = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("upload"),
    documentType: z.enum(["passport", "other"]),
    originalName: z.string().min(1).max(255),
    mimeType: z.enum(["image/jpeg", "image/png", "application/pdf"]),
    sizeBytes: z
      .number()
      .int()
      .min(1)
      .max(10 * 1024 * 1024),
  }),
  z.object({
    action: z.literal("complete"),
    storagePath: z.string().min(1).max(200),
  }),
  z.object({
    action: z.literal("download"),
    storagePath: z.string().min(1).max(200),
  }),
]);

export async function POST(request: Request) {
  if (!IDENTITY_VERIFICATION_ENABLED)
    return Response.json(
      { error: "not_found" },
      { status: 404, headers: { "Cache-Control": "private, no-store" } },
    );
  try {
    requireSameOrigin(request);
    const parsed = input.safeParse(await request.json());
    if (!parsed.success) throw new StorageError("Invalid document request");
    const body = parsed.data;
    const storage = kycStorage();
    const result = await withStorageActor(request, async (db, userId) => {
      if (body.action === "upload") {
        const storagePath = `${userId}/${randomUUID()}`;
        await db.query(
          "insert into storage.objects(bucket_id, name, owner, metadata) values ('kyc-documents', $1, $2, $3)",
          [storagePath, userId, JSON.stringify(body)],
        );
        // Conditional PUT makes the evidence append-only, including URL replay.
        const url = await getSignedUrl(
          storage.client,
          new PutObjectCommand({
            Bucket: storage.bucket,
            Key: storagePath,
            ContentType: body.mimeType,
            ContentLength: body.sizeBytes,
            IfNoneMatch: "*",
          }),
          { expiresIn: 300 },
        );
        return { url, storagePath };
      }
      const object = await db.query(
        "select owner, metadata from storage.objects where bucket_id = 'kyc-documents' and name = $1",
        [body.storagePath],
      );
      if (!object.rows.length)
        throw new StorageError("Document not found", 404);
      if (body.action === "download") {
        const docs = await db.query(
          "select id from public.kyc_documents where storage_path = $1",
          [body.storagePath],
        );
        if (!docs.rows.length)
          throw new StorageError("Document not found", 404);
        const url = await getSignedUrl(
          storage.client,
          new GetObjectCommand({
            Bucket: storage.bucket,
            Key: body.storagePath,
            ResponseContentDisposition: "attachment",
            ResponseCacheControl: "private, no-store",
          }),
          { expiresIn: 60 },
        );
        return { url };
      }
      if (object.rows[0].owner !== userId)
        throw new StorageError("Forbidden", 403);
      const metadata = object.rows[0].metadata;
      const head = await storage.client.send(
        new HeadObjectCommand({
          Bucket: storage.bucket,
          Key: body.storagePath,
        }),
      );
      if (
        head.ContentLength !== metadata.sizeBytes ||
        head.ContentType !== metadata.mimeType
      )
        throw new StorageError(
          "Uploaded document does not match its declared size or type",
        );
      // Only this server route can attest that the object exists in private UZ
      // storage. Return to the owner's RLS role before inserting the document.
      await db.query("reset role");
      await db.query(
        "insert into storage.verified_kyc_objects(name,owner,document_type,mime_type,size_bytes,original_name) values($1,$2,$3,$4,$5,$6) on conflict(name) do nothing",
        [
          body.storagePath,
          userId,
          metadata.documentType,
          metadata.mimeType,
          metadata.sizeBytes,
          metadata.originalName,
        ],
      );
      await db.query(
        "update storage.objects set metadata = metadata || '{\"finalized\": true}'::jsonb where bucket_id = 'kyc-documents' and name = $1 and owner = $2",
        [body.storagePath, userId],
      );
      await db.query("set local role authenticated");
      const existing = await db.query(
        "select * from public.kyc_documents where storage_path = $1",
        [body.storagePath],
      );
      if (existing.rows.length) return existing.rows[0];
      const { rows } = await db.query(
        `insert into public.kyc_documents(profile_id, storage_path, document_type, original_name, mime_type, size_bytes)
        values ($1, $2, $3, $4, $5, $6) returning *`,
        [
          userId,
          body.storagePath,
          metadata.documentType,
          metadata.originalName,
          metadata.mimeType,
          metadata.sizeBytes,
        ],
      );
      return rows[0];
    });
    return Response.json(result, {
      headers: { "Cache-Control": "private, no-store" },
    });
  } catch (error) {
    const response = storageFailure(error);
    response.headers.set("Cache-Control", "private, no-store");
    return response;
  }
}
