import Navbar from "@/components/landing/navbar";
import HeroSection from "@/components/landing/hero-section";
import CategoriesGrid from "@/components/landing/categories-grid";
import HowItWorks from "@/components/landing/how-it-works";
import WhyChooseUs from "@/components/landing/why-choose-us";
import CTASection from "@/components/landing/cta-section";
import Footer from "@/components/landing/footer";

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1">
        <HeroSection />
        <CategoriesGrid />
        <HowItWorks />
        <WhyChooseUs />
        <CTASection />
      </main>
      <Footer />
    </div>
  );
}
