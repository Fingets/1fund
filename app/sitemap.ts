import type { MetadataRoute } from "next";
import { listPublicCampaignSitemapEntries } from "@/app/_data/landing";
import { buildSitemap } from "@/utils/seo";

// ISR with on-demand invalidation (ADR-020): admin moderation writes
// revalidate /sitemap.xml, so a takedown leaves discovery on the next
// request; the hourly window is only drift control.
export const revalidate = 3600;

/**
 * Sitemap — public, indexable URLs only. The auth-gated dashboards
 * (/founder/*, /supporter/*, /admin/*) and the auth entry pages are
 * intentionally excluded; the public campaign pages (/campaigns/[slug]) are
 * the main SEO surface. Campaign URLs are live slugs of publicly routable
 * campaigns (active/successful/ended), fetched with the cookie-less anon
 * client, each dated by its own updated_at (rules in utils/seo.ts).
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  return buildSitemap(await listPublicCampaignSitemapEntries());
}
