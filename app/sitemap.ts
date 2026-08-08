import type { MetadataRoute } from "next";
import { SITE_URL } from "@/constants/site";
import { listPublicCampaignSlugs } from "@/app/_data/landing";

// ISR with on-demand invalidation (ADR-020): admin moderation writes
// revalidate /sitemap.xml, so a takedown leaves discovery on the next
// request; the hourly window is only drift control.
export const revalidate = 3600;

/**
 * Sitemap — public, indexable URLs only. The auth-gated dashboards
 * (/founder/*, /supporter/*, /admin/*) are intentionally excluded; the public
 * campaign pages (/campaigns/[slug]) are the main SEO surface. Campaign URLs
 * are live slugs of publicly routable campaigns (active/successful/ended),
 * fetched with the cookie-less anon client.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: SITE_URL,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${SITE_URL}/campaigns`,
      lastModified: now,
      changeFrequency: "daily",
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/login`,
      lastModified: now,
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: `${SITE_URL}/register`,
      lastModified: now,
      changeFrequency: "yearly",
      priority: 0.4,
    },
    {
      url: `${SITE_URL}/terms-conditions`,
      lastModified: now,
      changeFrequency: "yearly",
      priority: 0.2,
    },
    {
      url: `${SITE_URL}/privacy-policy`,
      lastModified: now,
      changeFrequency: "yearly",
      priority: 0.2,
    },
    {
      url: `${SITE_URL}/code-of-conduct`,
      lastModified: now,
      changeFrequency: "yearly",
      priority: 0.2,
    },
  ];

  const slugs = await listPublicCampaignSlugs();
  const campaignRoutes: MetadataRoute.Sitemap = slugs.map((slug) => ({
    url: `${SITE_URL}/campaigns/${slug}`,
    lastModified: now,
    changeFrequency: "daily" as const,
    priority: 0.8,
  }));

  return [...staticRoutes, ...campaignRoutes];
}
