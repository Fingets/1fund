/**
 * Public Campaign Page — /campaigns/[slug]
 *
 * The shareable, login-free view of a campaign — now server-rendered from
 * Neon (anon RLS), so anyone with the link gets real, indexable content.
 * The `[id]` route segment carries the campaign SLUG.
 */

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SITE_URL, SITE_NAME, OG_IMAGE } from "@/constants/site";
import { listPublicCampaignSlugs } from "@/app/_data/landing";
import { getPublicCampaign } from "./_data/get-campaign";
import { PublicCampaignView } from "./_components/public-campaign-view";

function truncate(text: string, max = 160): string {
  if (text.length <= max) return text;
  return `${text.slice(0, max - 1).trimEnd()}…`;
}

// ISR with on-demand invalidation (ADR-020): admin moderation writes
// revalidate every cached campaign page, so a cancelled campaign stops
// returning its body and media URLs on the next request; the time window is
// the safety net for founder content edits.
export const revalidate = 300;

// Required for the route cache: without generateStaticParams a dynamic
// segment renders fully dynamically and revalidate is ignored. Known public
// slugs prerender at build; new ones render on demand (dynamicParams
// default) and are then cached. Dummy-env builds return [] and prerender
// nothing.
export async function generateStaticParams() {
  const slugs = await listPublicCampaignSlugs();
  return slugs.map((slug) => ({ id: slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const campaign = await getPublicCampaign(id);
  // Unknown, pre-live, or taken-down slug: a real HTTP 404 (not-found.tsx),
  // so crawlers drop the URL instead of indexing a "not found" page as 200.
  if (!campaign) notFound();

  const description = truncate(campaign.short_description);
  const url = `${SITE_URL}/campaigns/${campaign.slug}`;
  const ogTitle = `${campaign.name} · ${SITE_NAME}`;

  // The campaign's own imagery makes the share card (Telegram is the primary
  // share channel here); the generic site image is only the fallback.
  // Gallery images are absolute Vercel Blob URLs; OG_IMAGE is a local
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
  if (!campaign) notFound();
  return <PublicCampaignView campaign={campaign} />;
}
