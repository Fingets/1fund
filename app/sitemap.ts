import type { MetadataRoute } from "next";
import projectsData from "@/mock/projects.json";
import { SITE_URL } from "@/constants/site";

/**
 * Sitemap — public, indexable URLs only. The auth-gated dashboards
 * (/founder/*, /supporter/*) are intentionally excluded; the public campaign
 * pages (/campaigns/[id]) are the main SEO surface.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: SITE_URL, lastModified: now, changeFrequency: "weekly", priority: 1 },
    { url: `${SITE_URL}/login`, lastModified: now, changeFrequency: "yearly", priority: 0.3 },
    { url: `${SITE_URL}/register`, lastModified: now, changeFrequency: "yearly", priority: 0.4 },
    { url: `${SITE_URL}/terms-conditions`, lastModified: now, changeFrequency: "yearly", priority: 0.2 },
    { url: `${SITE_URL}/privacy-policy`, lastModified: now, changeFrequency: "yearly", priority: 0.2 },
    { url: `${SITE_URL}/code-of-conduct`, lastModified: now, changeFrequency: "yearly", priority: 0.2 },
  ];

  const campaignRoutes: MetadataRoute.Sitemap = (
    projectsData as Array<{ id: string }>
  ).map((p) => ({
    url: `${SITE_URL}/campaigns/${p.id}`,
    lastModified: now,
    changeFrequency: "daily" as const,
    priority: 0.8,
  }));

  return [...staticRoutes, ...campaignRoutes];
}
