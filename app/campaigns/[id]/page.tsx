/**
 * Public Campaign Page — /campaigns/[slug]
 *
 * The shareable, login-free view of a campaign — now server-rendered from
 * Supabase (anon RLS), so anyone with the link gets real, indexable content.
 * The `[id]` route segment carries the campaign SLUG.
 */

import type { Metadata } from "next";
import { SITE_URL, SITE_NAME, OG_IMAGE } from "@/constants/site";
import { getPublicCampaign } from "./_data/get-campaign";
import { PublicCampaignView } from "./_components/public-campaign-view";

function truncate(text: string, max = 160): string {
  if (text.length <= max) return text;
  return `${text.slice(0, max - 1).trimEnd()}…`;
}

// Render against current anon RLS on every request. A cancelled campaign must
// stop returning its body and media URLs without waiting for an ISR window.
export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const campaign = await getPublicCampaign(id);
  if (!campaign) return { title: "Campaign not found" };

  const description = truncate(campaign.short_description);
  const url = `${SITE_URL}/campaigns/${campaign.slug}`;
  const ogTitle = `${campaign.name} · ${SITE_NAME}`;

  // The campaign's own imagery makes the share card (Telegram is the primary
  // share channel here); the generic site image is only the fallback.
  // Gallery images are absolute Supabase Storage URLs; OG_IMAGE is a local
  // asset resolved against metadataBase.
  const gallery = Array.isArray(campaign.image_urls)
    ? (campaign.image_urls as string[]).filter((u) => typeof u === "string")
    : [];
  const ogImage = gallery[0] ?? campaign.thumbnail_url ?? OG_IMAGE;

  return {
    title: campaign.name,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: "website",
      siteName: SITE_NAME,
      url,
      title: ogTitle,
      description,
      images: [{ url: ogImage, alt: campaign.name }],
    },
    twitter: {
      card: "summary_large_image",
      title: ogTitle,
      description,
      images: [ogImage],
    },
  };
}

export default async function PublicCampaignPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const campaign = await getPublicCampaign(id);
  return <PublicCampaignView campaign={campaign} />;
}
