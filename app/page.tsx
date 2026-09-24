import TopNavbar from "@/components/landing/top-navbar";
import HeroSection from "@/components/landing/hero-section";
import WhoWeAre from "@/components/landing/who-we-are";
import HowItWorks from "@/components/landing/how-it-works";
import StatsBar from "@/components/landing/stats-bar";
// Repurposed to "Recently Launched" for the no-payment era (file name kept)
import RecentlyLaunchedTicker from "@/components/landing/recently-funded-ticker";
import WhyChooseUs from "@/components/landing/why-choose-us";
import FeaturedCampaign from "@/components/landing/featured-campaign";
import FeaturedStartups from "@/components/landing/featured-startups";
import CategoriesGrid from "@/components/landing/categories-grid";
import Testimonials from "@/components/landing/testimonials";
import StartCampaignCTA from "@/components/landing/start-campaign-cta";
import FAQSection from "@/components/landing/faq-section";
import FooterWithCTA from "@/components/landing/footer-with-cta";
import StructuredData from "@/components/landing/structured-data";
import { getLandingData } from "@/app/_data/landing";
import type { Metadata } from "next";

// Self-referencing canonical (resolved against metadataBase → 1fund.uz), so
// a duplicate host serving this page points crawlers back to the one copy.
export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

// ISR with on-demand invalidation (ADR-020): admin moderation writes call
// revalidatePublicCampaignSurfaces(), so a takedown disappears on the next
// request; the time window below is only the safety net for founder content
// edits and drift.
export const revalidate = 300;

// The payment-partners marquee (components/landing/partners-section.tsx) is
// intentionally NOT rendered: payments are not integrated yet, so advertising
// payment rails on the landing page would be dishonest. Re-add it when
// payments launch.

export default async function Home() {
  const data = await getLandingData();

  return (
    <>
      <div className="relative w-full">
        {/* Top Navbar */}
        <TopNavbar />

        {/* Landing Sections (live Neon data; sections hide when empty) */}
        <main>
          <HeroSection />
          <WhoWeAre />
          <HowItWorks />
          <StatsBar stats={data.stats} />
          <RecentlyLaunchedTicker campaigns={data.recentlyLaunched} />
          <WhyChooseUs />
          <FeaturedCampaign campaign={data.spotlight} />
          <FeaturedStartups projects={data.featured} />
          <CategoriesGrid counts={data.categoryCounts} />
          <Testimonials testimonials={data.testimonials} />
          <StartCampaignCTA />
          <FAQSection />
          <FooterWithCTA />
        </main>
      </div>
      <StructuredData campaigns={data.seoCampaigns} />
    </>
  );
}
