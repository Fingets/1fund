/**
 * Image uploads — Supabase Storage `campaign-images` (campaign gallery +
 * team member photos) and `avatars` (profile pictures) buckets, created in
 * migration 0024.
 *
 * Mirrors services/campaign-video-service.ts: files are stored under the
 * uploader's folder (`<uid>/<timestamp>-<uuid>.<ext>`), which the bucket
 * policies key on, and the returned public URL is what gets persisted
 * (campaigns.image_urls / team_members.image_url / profiles.avatar_url).
 */

import { createClient } from "@/utils/supabase/client";

const CAMPAIGN_BUCKET = "campaign-images";
const AVATAR_BUCKET = "avatars";

/** Per-file caps, enforced client-side and by each bucket's file_size_limit. */
export const MAX_IMAGE_MB = 5;
export const MAX_AVATAR_MB = 2;

/** Gallery size cap per campaign, enforced in the create/edit forms. */
export const MAX_CAMPAIGN_IMAGES = 6;

/** MIME types the buckets accept, mapped to the stored file extension. */
export const ACCEPTED_IMAGE_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

/** `accept` attribute value for image file inputs. */
export const IMAGE_FILE_ACCEPT = Object.keys(ACCEPTED_IMAGE_TYPES).join(",");

/**
 * Pre-upload check; returns a message key (resolved by the caller in its own
 * namespace), or null when the file is acceptable.
 */
export function validateImageFile(
  file: File,
  maxMB: number = MAX_IMAGE_MB,
): "imageUnsupportedType" | "imageTooLarge" | null {
  if (!ACCEPTED_IMAGE_TYPES[file.type]) return "imageUnsupportedType";
  if (file.size > maxMB * 1024 * 1024) return "imageTooLarge";
  return null;
}

async function uploadTo(bucket: string, file: File): Promise<string> {
  const supabase = createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  const ext = ACCEPTED_IMAGE_TYPES[file.type];
  if (!ext) throw new Error(`Unsupported image type: ${file.type}`);

  const path = `${user.id}/${Date.now()}-${crypto.randomUUID()}.${ext}`;
  const { error } = await supabase.storage.from(bucket).upload(path, file, {
    contentType: file.type,
    cacheControl: "3600",
  });
  if (error) throw error;

  return supabase.storage.from(bucket).getPublicUrl(path).data.publicUrl;
}

/** Upload a campaign gallery image or team member photo; resolves to the public URL. */
export function uploadCampaignImage(file: File): Promise<string> {
  return uploadTo(CAMPAIGN_BUCKET, file);
}

/** Upload a profile picture; resolves to the public URL. */
export function uploadAvatar(file: File): Promise<string> {
  return uploadTo(AVATAR_BUCKET, file);
}

/** Extract the object path from one of our buckets' public URLs, or null. */
function storagePath(bucket: string, url: string): string | null {
  const marker = `/storage/v1/object/public/${bucket}/`;
  const idx = url.indexOf(marker);
  if (idx === -1) return null;
  return decodeURIComponent(url.slice(idx + marker.length).split("?")[0]);
}

/**
 * Best-effort cleanup of an uploaded campaign image once it's been removed
 * from a form. No-op for external URLs, skipped while any campaign gallery,
 * thumbnail, or team member photo still references the URL, and never throws
 * — a leftover object must not fail the flow that triggered it.
 */
export async function deleteCampaignImage(url: string): Promise<void> {
  try {
    const path = storagePath(CAMPAIGN_BUCKET, url);
    if (!path) return;

    const supabase = createClient();
    const [gallery, thumbs, team] = await Promise.all([
      supabase
        .from("campaigns")
        .select("id", { count: "exact", head: true })
        .contains("image_urls", JSON.stringify([url])),
      supabase
        .from("campaigns")
        .select("id", { count: "exact", head: true })
        .eq("thumbnail_url", url),
      supabase
        .from("team_members")
        .select("id", { count: "exact", head: true })
        .eq("image_url", url),
    ]);
    const referenced =
      gallery.error ||
      thumbs.error ||
      team.error ||
      (gallery.count ?? 0) > 0 ||
      (thumbs.count ?? 0) > 0 ||
      (team.count ?? 0) > 0;
    if (referenced) return;

    await supabase.storage.from(CAMPAIGN_BUCKET).remove([path]);
  } catch {
    // best-effort only
  }
}

/**
 * Best-effort cleanup of a replaced or abandoned avatar upload. Avatar objects
 * are owner-owned assets; cross-profile URL reuse is not an ownership model we
 * preserve. Both this check and Storage RLS limit deletion to the caller's
 * avatar folder. Never throws.
 */
export async function deleteAvatar(url: string): Promise<void> {
  try {
    const path = storagePath(AVATAR_BUCKET, url);
    if (!path) return;

    const supabase = createClient();
    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();
    if (userError || !user || path.split("/", 1)[0] !== user.id) return;

    const { count, error } = await supabase
      .from("profiles")
      .select("id", { count: "exact", head: true })
      .eq("id", user.id)
      .eq("avatar_url", url);
    if (error || (count ?? 0) > 0) return;

    await supabase.storage.from(AVATAR_BUCKET).remove([path]);
  } catch {
    // best-effort only
  }
}
