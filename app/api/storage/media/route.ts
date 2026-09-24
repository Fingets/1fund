import { handleUpload, type HandleUploadBody } from "@vercel/blob/client";
import { del } from "@vercel/blob";
import { identityPool } from "@/lib/auth/options";
import { parseMediaPath } from "@/lib/storage/policy";
import {
  requireSameOrigin,
  storageFailure,
  StorageError,
  withStorageActor,
} from "@/lib/storage/database";

export const runtime = "nodejs";
export async function POST(request: Request) {
  try {
    const body = (await request.json()) as HandleUploadBody;
    const response = await handleUpload({
      request,
      body,
      onBeforeGenerateToken: async (pathname) => {
        requireSameOrigin(request);
        return withStorageActor(request, async (db, userId) => {
          const { bucket, name, policy } = parseMediaPath(pathname, userId);
          // The existing storage policies enforce owner, role and active status.
          await db.query(
            "insert into storage.objects(bucket_id, name, owner) values ($1, $2, $3)",
            [bucket, name, userId],
          );
          return {
            allowedContentTypes: [...policy.types],
            maximumSizeInBytes: policy.limit,
            addRandomSuffix: false,
            allowOverwrite: false,
            validUntil: Date.now() + 5 * 60 * 1000,
            tokenPayload: JSON.stringify({ bucket, name }),
          };
        });
      },
      onUploadCompleted: async ({ blob, tokenPayload }) => {
        // handleUpload authenticates this callback before invoking us.
        const { bucket, name } = JSON.parse(tokenPayload || "{}");
        if (blob.pathname !== `${bucket}/${name}`)
          throw new Error("Upload path mismatch");
        await identityPool().query(
          "update storage.objects set metadata = jsonb_build_object('url', $3::text) where bucket_id = $1 and name = $2",
          [bucket, name, blob.url],
        );
      },
    });
    return Response.json(response);
  } catch (error) {
    return storageFailure(error);
  }
}

export async function DELETE(request: Request) {
  try {
    requireSameOrigin(request);
    const { url } = await request.json();
    if (typeof url !== "string" || url.length > 2048)
      throw new StorageError("Invalid URL");
    await withStorageActor(request, async (db) => {
      const { rows } = await db.query(
        "select id, bucket_id, name from storage.objects where metadata->>'url' = $1 and bucket_id <> 'kyc-documents'",
        [url],
      );
      if (!rows.length) throw new StorageError("File not found", 404);
      const object = rows[0];
      // Check references across ALL campaigns, including rows hidden by RLS.
      await db.query("reset role");
      const references = await db.query(
        `select exists(select from public.campaigns where thumbnail_url = $1 or video_url = $1 or image_urls @> to_jsonb(array[$1::text]))
        or exists(select from public.team_members where image_url = $1)
        or exists(select from public.profiles where avatar_url = $1 or banner_url = $1)
        or exists(select from public.testimonials where avatar_url = $1) as used`,
        [url],
      );
      await db.query("set local role authenticated");
      if (references.rows[0].used) return;
      const result = await db.query(
        "delete from storage.objects where id = $1 returning id",
        [object.id],
      );
      if (!result.rowCount) throw new StorageError("Removal forbidden", 403);
      await del(url);
    });
    return Response.json({ ok: true });
  } catch (error) {
    return storageFailure(error);
  }
}
