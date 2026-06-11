/**
 * Public Campaign Page — /campaigns/[id]
 *
 * The shareable, login-free view of a campaign. Lives outside the role folders
 * so it gets no dashboard shell and no client-side auth gate — anyone with the
 * link can see it (which is what makes campaign links worth sharing).
 *
 * Server component: provides per-campaign SEO via `generateMetadata`, and
 * prerenders the known campaigns to static, indexable HTML via
 * `generateStaticParams`. The interactive view is the client component below.
 */

import type { Metadata } from "next";
import projectsData from "@/mock/projects.json";
import { SITE_URL, SITE_NAME, OG_IMAGE } from "@/constants/site";
import { PublicCampaignView } from "./_components/public-campaign-view";

type Campaign = { id: string; name: string; shortDescription: string };

function findCampaign(id: string): Campaign | undefined {
  return (projectsData as Campaign[]).find((p) => p.id === id);
}

function truncate(text: string, max = 160): string {
  if (text.length <= max) return text;
  return `${text.slice(0, max - 1).trimEnd()}…`;
}

export function generateStaticParams() {
  return (projectsData as Campaign[]).map((p) => ({ id: p.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const campaign = findCampaign(id);
  if (!campaign) {
    return { title: "Campaign not found" };
  }

  const description = truncate(campaign.shortDescription);
  const url = `${SITE_URL}/campaigns/${id}`;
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

export default function PublicCampaignPage() {
  return <PublicCampaignView />;
}
