"use client";
import { upload } from "@vercel/blob/client";
import { getCurrentUser } from "@/lib/auth/client";
import type { MediaBucket } from "./policy";

export async function uploadPublicMedia(
  bucket: MediaBucket,
  file: File,
  extension: string,
) {
  const {
    data: { user },
  } = await getCurrentUser();
  if (!user) throw new Error("Not authenticated");
  const blob = await upload(
    `${bucket}/${user.id}/${crypto.randomUUID()}.${extension}`,
    file,
    {
      access: "public",
      handleUploadUrl: "/api/storage/media",
      contentType: file.type,
    },
  );
  return blob.url;
}
export async function removePublicMedia(url: string) {
  const response = await fetch("/api/storage/media", {
    method: "DELETE",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ url }),
  });
  if (!response.ok) throw new Error("Unable to remove file");
}
export class StorageRequestError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
  }
}

export async function storageRequest(body: Record<string, unknown>) {
  const response = await fetch("/api/storage/kyc", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const result = await response.json();
  if (!response.ok)
    throw new StorageRequestError(
      result.error || "Document request failed",
      response.status,
    );
  return result;
}
