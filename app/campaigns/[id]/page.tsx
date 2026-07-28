/**
 * Public Campaign Page — /campaigns/[slug]
 *
 * The shareable, login-free view of a campaign — now server-rendered from
 * Supabase (anon RLS), so anyone with the link gets real, indexable content.
 * The `[id]` route segment carries the campaign SLUG.
 */

import type { Metadata } from "next";
import { SITE_URL, SITE_NAME, OG_IMAGE } from "@/constants/site";
import { getPublicCampaign, listCampaignSlugs } from "./_data/get-campaign";
import { PublicCampaignView } from "./_components/public-campaign-view";

function truncate(text: string, max = 160): string {
  if (text.length <= max) return text;
  return `${text.slice(0, max - 1).trimEnd()}…`;
}

/**
 * ISR window, matching the landing page (`app/page.tsx`). Without it the route
 * is prerendered once at build time and never refreshes, so founder edits and
 * the reserved-interest totals stay frozen on the public page until the next
 * deploy.
 */
export const revalidate = 300;

export async function generateStaticParams() {
  const slugs = await listCampaignSlugs();
  return slugs.map((slug) => ({ id: slug }));
}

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
      images: [{ url: OG_IMAGE }],
    },
    twitter: {
      card: "summary_large_image",
      title: ogTitle,
      description,
      images: [OG_IMAGE],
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
