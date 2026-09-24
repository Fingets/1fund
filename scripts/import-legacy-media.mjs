import { Pool } from "pg";
import { put, head } from "@vercel/blob";
import { PutObjectCommand, GetObjectCommand } from "@aws-sdk/client-s3";
import { createHash } from "node:crypto";
import { kycStorage } from "../lib/storage/kyc.ts";

if (
  process.env.IMPORT_LEGACY_DATA !== "1" ||
  !process.env.LEGACY_DATABASE_URL ||
  !process.env.DATABASE_URL ||
  !process.env.LEGACY_STORAGE_URL ||
  !process.env.LEGACY_STORAGE_SERVICE_KEY
)
  throw new Error(
    "Configure the explicit legacy source and target before importing media",
  );
const source = new Pool({
  connectionString: process.env.LEGACY_DATABASE_URL,
  max: 1,
});
const target = new Pool({ connectionString: process.env.DATABASE_URL, max: 1 });
const digest = (bytes) => createHash("sha256").update(bytes).digest("hex");
try {
  const sourceUrl = new URL(process.env.LEGACY_STORAGE_URL);
  if (sourceUrl.protocol !== "https:")
    throw new Error("Legacy storage must use HTTPS");
  const objects = await source.query(
    "select bucket_id, name, metadata from storage.objects where bucket_id in ('avatars','campaign-images','campaign-videos','kyc-documents') order by bucket_id,name",
  );
  for (const object of objects.rows) {
    const owner = object.name.split("/")[0];
    if (!/^[0-9a-f-]{36}$/.test(owner))
      throw new Error("Legacy object has no valid owner; review it manually");
    const existing = await target.query(
      "select metadata from storage.objects where bucket_id=$1 and name=$2",
      [object.bucket_id, object.name],
    );
    if (existing.rows[0]?.metadata?.imported) continue;
    const isPrivate = object.bucket_id === "kyc-documents";
    const privateStore = isPrivate ? kycStorage() : null; // Fail before downloading if UZ is unavailable.
    const path = object.name.split("/").map(encodeURIComponent).join("/");
    const download = await fetch(
      new URL(
        `/storage/v1/object/authenticated/${object.bucket_id}/${path}`,
        sourceUrl,
      ),
      {
        headers: {
          Authorization: `Bearer ${process.env.LEGACY_STORAGE_SERVICE_KEY}`,
          apikey: process.env.LEGACY_STORAGE_SERVICE_KEY,
        },
        redirect: "error",
      },
    );
    if (!download.ok)
      throw new Error(`Source storage returned ${download.status}`);
    const bytes = new Uint8Array(await download.arrayBuffer());
    const contentType =
      download.headers.get("content-type") || object.metadata?.mimetype;
    if (!contentType || bytes.length > 50 * 1024 * 1024)
      throw new Error("Legacy object needs manual size/type review");
    let newUrl;
    if (privateStore) {
      try {
        await privateStore.client.send(
          new PutObjectCommand({
            Bucket: privateStore.bucket,
            Key: object.name,
            Body: bytes,
            ContentType: contentType,
            IfNoneMatch: "*",
          }),
        );
      } catch (error) {
        if (error?.$metadata?.httpStatusCode !== 412) throw error;
        // An interrupted prior run may already have written this immutable key.
        const found = await privateStore.client.send(
          new GetObjectCommand({
            Bucket: privateStore.bucket,
            Key: object.name,
          }),
        );
        const existingBytes = await found.Body.transformToByteArray();
        if (
          found.ContentType !== contentType ||
          digest(existingBytes) !== digest(bytes)
        )
          throw new Error("Private destination object differs from source");
      }
    } else {
      const pathname = `${object.bucket_id}/${object.name}`;
      try {
        newUrl = (
          await put(pathname, bytes, {
            access: "public",
            addRandomSuffix: false,
            allowOverwrite: false,
            contentType,
          })
        ).url;
      } catch (error) {
        const found = await head(pathname).catch(() => null);
        if (
          !found ||
          found.size !== bytes.length ||
          found.contentType !== contentType
        )
          throw error;
        const existingBlob = await fetch(found.url, { redirect: "error" });
        if (
          !existingBlob.ok ||
          digest(new Uint8Array(await existingBlob.arrayBuffer())) !==
            digest(bytes)
        )
          throw new Error("Public destination object differs from source");
        newUrl = found.url;
      }
    }
    const db = await target.connect();
    try {
      await db.query("begin");
      let metadata = { imported: true, url: newUrl };
      if (isPrivate) {
        const document = (
          await db.query(
            "select * from public.kyc_documents where storage_path=$1",
            [object.name],
          )
        ).rows[0];
        metadata = {
          imported: true,
          finalized: true,
          documentType: document?.document_type,
          mimeType: contentType,
          sizeBytes: bytes.length,
          originalName: document?.original_name,
        };
        if (document)
          await db.query(
            "insert into storage.verified_kyc_objects(name,owner,document_type,mime_type,size_bytes,original_name) values($1,$2,$3,$4,$5,$6) on conflict(name) do nothing",
            [
              object.name,
              owner,
              document.document_type,
              contentType,
              bytes.length,
              document.original_name,
            ],
          );
      } else {
        const oldUrl = new URL(
          `/storage/v1/object/public/${object.bucket_id}/${path}`,
          sourceUrl,
        ).toString();
        await db.query(
          "update public.profiles set avatar_url=$2 where avatar_url=$1",
          [oldUrl, newUrl],
        );
        await db.query(
          "update public.profiles set banner_url=$2 where banner_url=$1",
          [oldUrl, newUrl],
        );
        await db.query(
          "update public.testimonials set avatar_url=$2 where avatar_url=$1",
          [oldUrl, newUrl],
        );
        await db.query(
          "update public.team_members set image_url=$2 where image_url=$1",
          [oldUrl, newUrl],
        );
        await db.query(
          "update public.campaigns set thumbnail_url=case when thumbnail_url=$1 then $2 else thumbnail_url end, video_url=case when video_url=$1 then $2 else video_url end, image_urls=(select coalesce(jsonb_agg(case when value #>> '{}' = $1 then to_jsonb($2::text) else value end),'[]'::jsonb) from jsonb_array_elements(image_urls)) where thumbnail_url=$1 or video_url=$1 or image_urls @> to_jsonb(array[$1::text])",
          [oldUrl, newUrl],
        );
      }
      await db.query(
        "insert into storage.objects(bucket_id,name,owner,metadata) values($1,$2,$3,$4) on conflict(bucket_id,name) do update set metadata=excluded.metadata",
        [object.bucket_id, object.name, owner, JSON.stringify(metadata)],
      );
      await db.query("commit");
    } catch (error) {
      await db.query("rollback");
      throw error;
    } finally {
      db.release();
    }
  }
  console.log(
    `Migrated ${objects.rowCount} media objects. Source objects were not modified.`,
  );
} finally {
  await source.end();
  await target.end();
}
