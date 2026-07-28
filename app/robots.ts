import type { MetadataRoute } from "next";
import { SITE_URL } from "@/constants/site";

/**
 * Robots — allow the public surface (landing, campaigns, auth entry, legal),
 * disallow the auth-gated dashboards and the mock API. `host` is included for
 * Yandex, which is widely used in the target market.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/founder/", "/supporter/", "/admin/", "/auth/", "/api/"],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
