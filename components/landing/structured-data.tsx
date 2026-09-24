import { socialLinks } from "@/constants/social-links";
/**
 * JSON-LD structured data for the landing page. Rendered as real <script> tags
 * in the markup (not injected via useEffect) so it is present in the
 * server-rendered HTML and visible to crawlers. URLs come from the canonical
 * SITE_URL rather than window.location.
 *
 * Campaign entries are live: slug + name pairs for publicly routable
 * campaigns (active/successful/ended), fetched server-side in
 * app/_data/landing.ts — the public campaign page resolves by SLUG, so only
 * slug URLs are emitted. The ItemList is omitted when there are no campaigns.
 */

import { SITE_URL, SITE_NAME, SITE_DESCRIPTION } from "@/constants/site";

export default function StructuredData({
  campaigns,
}: {
  campaigns: { slug: string; name: string }[];
}) {
  const organization = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: SITE_NAME,
    description: SITE_DESCRIPTION,
    url: SITE_URL,
    sameAs: socialLinks.map((link) => link.href),
  };

  const itemList =
    campaigns.length > 0
      ? {
          "@context": "https://schema.org",
          "@type": "ItemList",
          name: "1fund campaigns",
          itemListElement: campaigns.map((campaign, index) => ({
            "@type": "ListItem",
            position: index + 1,
            url: `${SITE_URL}/campaigns/${campaign.slug}`,
            name: campaign.name,
          })),
        }
      : null;

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(organization) }}
      />
      {itemList && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(itemList) }}
        />
      )}
    </>
  );
}
