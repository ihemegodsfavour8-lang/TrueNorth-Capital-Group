"use client";

import Header from "@/components/Header";
import HeroSection from "@/components/HeroSection";
import FeatureSection from "@/components/FeatureSection";
import PremiumBenefitsSection from "@/components/PremiumBenefitsSection";
import StatsSection from "@/components/StatsSection";
import CTABanner from "@/components/CTABanner";
import FractionalSharesSection from "@/components/FractionalSharesSection";
import ZeroCommissionSection from "@/components/ZeroCommissionSection";
import SecuritiesLendingSection from "@/components/SecuritiesLendingSection";
import TestimonialSection from "@/components/TestimonialSection";
import GetToKnowUsSection from "@/components/GetToKnowUsSection";
import FAQSection from "@/components/FAQSection";
import Footer from "@/components/Footer";

export default function Home() {
  return (
    <main className="marketing-page-shell min-h-screen bg-transparent">
      <Header />
      <HeroSection />
      <div id="private-investments">
        <FeatureSection />
      </div>
      <div id="premium-access">
        <PremiumBenefitsSection />
      </div>
      <div id="managed-portfolios">
        <StatsSection />
      </div>
      <CTABanner />
      <div id="account-types">
        <FractionalSharesSection />
      </div>
      <div id="pricing">
        <ZeroCommissionSection />
      </div>
      <SecuritiesLendingSection />
      <TestimonialSection />
      <GetToKnowUsSection />
      <div id="learning">
        <FAQSection />
      </div>
      <Footer />
    </main>
  );
}
