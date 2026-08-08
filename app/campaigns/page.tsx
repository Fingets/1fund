/**
 * Public campaign catalogue — /campaigns
 *
 * The anonymous browse surface (release-plan Phase 3): every publicly
 * routable campaign, server-fetched with the cookie-less anon client and
 * rendered as crawlable links. Uses the landing chrome (navbar + footer) so
 * an anonymous visitor keeps one coherent shell.
 */

import type { Metadata } from "next";
import TopNavbar from "@/components/landing/top-navbar";
import FooterWithCTA from "@/components/landing/footer-with-cta";
import { SITE_URL, SITE_NAME, OG_IMAGE } from "@/constants/site";
import { listCatalogueCampaigns } from "./_data/list-campaigns";
import { CampaignsCatalogue } from "./_components/campaigns-catalogue";

// Match the current public-surface posture: campaign takedowns must disappear
// on the next request (0029/ADR-009). The cached-rendering + on-demand
// revalidation change lands for all public routes together (release-plan
// Phase 3, caching step).
export const dynamic = "force-dynamic";

const TITLE = "Kampaniyalar katalogi";
const DESCRIPTION =
  "1fund’dagi barcha faol va yakunlangan kraudfanding kampaniyalari. Loyihalarni kashf eting va qiziqishingizni bron qiling — bron bosqichida toʻlov olinmaydi.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: `${SITE_URL}/campaigns` },
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    url: `${SITE_URL}/campaigns`,
    title: `${TITLE} · ${SITE_NAME}`,
    description: DESCRIPTION,
    images: [{ url: OG_IMAGE }],
  },
};

export default async function CampaignsPage() {
  const campaigns = await listCatalogueCampaigns();

  return (
    <div className="relative w-full">
      <TopNavbar />
      <main>
        <CampaignsCatalogue campaigns={campaigns} />
      </main>
      <FooterWithCTA />
    </div>
  );
}
