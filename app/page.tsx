"use client";

import TopNavbar from "@/components/landing/top-navbar";
import HeroSection from "@/components/landing/hero-section";
import WhoWeAre from "@/components/landing/who-we-are";
import HowItWorks from "@/components/landing/how-it-works";
import StatsBar from "@/components/landing/stats-bar";
import RecentlyFundedTicker from "@/components/landing/recently-funded-ticker";
import WhyChooseUs from "@/components/landing/why-choose-us";
import PartnersSection from "@/components/landing/partners-section";
import FeaturedCampaign from "@/components/landing/featured-campaign";
import FeaturedStartups from "@/components/landing/featured-startups";
import CategoriesGrid from "@/components/landing/categories-grid";
import Testimonials from "@/components/landing/testimonials";
import StartCampaignCTA from "@/components/landing/start-campaign-cta";
import FAQSection from "@/components/landing/faq-section";
import FooterWithCTA from "@/components/landing/footer-with-cta";
import StructuredData from "@/components/landing/structured-data";
import SmoothScrollProvider from "@/components/layout/smooth-scroll-provider";

export default function Home() {
  return (
    <>
      <SmoothScrollProvider>
        <div className="relative w-full">
          {/* Top Navbar */}
          <TopNavbar />

          {/* Landing Sections */}
          <main>
            <HeroSection />
            <WhoWeAre />
            <HowItWorks />
            <StatsBar />
            <RecentlyFundedTicker />
            <WhyChooseUs />
            <PartnersSection />
            <FeaturedCampaign />
            <FeaturedStartups />
            <CategoriesGrid />
            <Testimonials />
            <StartCampaignCTA />
            <FAQSection />
            <FooterWithCTA />
          </main>
        </div>
      </SmoothScrollProvider>
      <StructuredData />
    </>
  );
}
