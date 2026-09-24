/** Uploaded galleries take precedence; retain thumbnails for older projects. */
export function campaignImages(
  gallery: unknown,
  thumbnail?: string | null,
): string[] {
  const images = Array.isArray(gallery)
    ? gallery.filter(
        (image): image is string =>
          typeof image === "string" && image.trim().length > 0,
      )
    : [];
  return images.length ? images : thumbnail ? [thumbnail] : [];
}
