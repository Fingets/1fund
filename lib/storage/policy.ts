export const MEDIA_BUCKETS = {
  avatars: {
    limit: 2 * 1024 * 1024,
    types: ["image/jpeg", "image/png", "image/webp"],
    extensions: ["jpg", "jpeg", "png", "webp"],
  },
  "campaign-images": {
    limit: 5 * 1024 * 1024,
    types: ["image/jpeg", "image/png", "image/webp"],
    extensions: ["jpg", "jpeg", "png", "webp"],
  },
  "campaign-videos": {
    limit: 50 * 1024 * 1024,
    types: ["video/mp4", "video/webm", "video/ogg"],
    extensions: ["mp4", "webm", "ogg"],
  },
} as const;
export type MediaBucket = keyof typeof MEDIA_BUCKETS;
export function parseMediaPath(pathname: string, userId: string) {
  const [bucket, owner, file, ...extra] = pathname.split("/");
  if (
    !Object.hasOwn(MEDIA_BUCKETS, bucket) ||
    owner !== userId ||
    extra.length ||
    !/^[0-9a-f-]{36}\.[a-z]+$/.test(file || "")
  )
    throw new Error("Invalid media path");
  const policy = MEDIA_BUCKETS[bucket as MediaBucket];
  if (
    !(policy.extensions as readonly string[]).includes(file.split(".").pop()!)
  )
    throw new Error("Invalid file extension");
  return { bucket: bucket as MediaBucket, name: `${owner}/${file}`, policy };
}
