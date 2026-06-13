/**
 * JSON-LD structured data for the landing page. Rendered as real <script> tags
 * in the markup (not injected via useEffect) so it is present in the
 * server-rendered HTML and visible to crawlers. URLs come from the canonical
 * SITE_URL rather than window.location.
 */

import projectsData from "@/mock/projects.json";
import { SITE_URL, SITE_NAME, SITE_DESCRIPTION } from "@/constants/site";

type Campaign = {
  id: string;
  name: string;
  shortDescription: string;
  category: string;
};

export default function StructuredData() {
  const organization = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: SITE_NAME,
    description: SITE_DESCRIPTION,
    url: SITE_URL,
    sameAs: ["https://t.me/1fund_uz"],
  };

  const itemList = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "1fund campaigns",
    itemListElement: (projectsData as Campaign[]).map((project, index) => ({
      "@type": "ListItem",
      position: index + 1,
      url: `${SITE_URL}/campaigns/${project.id}`,
      name: project.name,
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(organization) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(itemList) }}
      />
    </>
  );
}
