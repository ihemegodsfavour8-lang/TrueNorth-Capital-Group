"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import PromoBanner from "@/components/PromoBanner";
import Header from "@/components/Header";
import HeroSection from "@/components/HeroSection";
import FeatureSection from "@/components/FeatureSection";
import QuestradePlusSection from "@/components/QuestradePlusSection";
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
  const { status } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (status === "authenticated") {
      router.push("/dashboard");
    }
  }, [status, router]);

  if (status === "authenticated") {
    return null; // Or a loading spinner
  }
  return (
    <main className="min-h-screen bg-transparent">
      <PromoBanner />
      <Header />
      <HeroSection />
      <FeatureSection />
      <QuestradePlusSection />
      <StatsSection />
      <CTABanner />
      <FractionalSharesSection />
      <ZeroCommissionSection />
      <SecuritiesLendingSection />
      <TestimonialSection />
      <GetToKnowUsSection />
      <FAQSection />
      <Footer />
    </main>
  );
}
