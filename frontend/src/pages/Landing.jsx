import React from "react";
import Navbar from "@/components/aurora/Navbar";
import Hero from "@/components/aurora/Hero";
import SocialProof from "@/components/aurora/SocialProof";
import Problem from "@/components/aurora/Problem";
import Solution from "@/components/aurora/Solution";
import RoiCalculator from "@/components/aurora/RoiCalculator";
import VideoWalkthrough from "@/components/aurora/VideoWalkthrough";
import Features from "@/components/aurora/Features";
import HowItWorks from "@/components/aurora/HowItWorks";
import Pricing from "@/components/aurora/Pricing";
import FAQ from "@/components/aurora/FAQ";
import FinalCTA from "@/components/aurora/FinalCTA";
import Footer from "@/components/aurora/Footer";
import { LeadDialogProvider } from "@/components/aurora/LeadDialog";
import SmoothScroll from "@/components/aurora/SmoothScroll";

export default function Landing() {
  return (
    <LeadDialogProvider>
      <div data-testid="landing-page" className="bg-[#FBFBF9] text-[#023020]">
        {/* Navbar lives OUTSIDE smooth-content so it stays fixed during smooth scroll */}
        <Navbar />
        <SmoothScroll>
          {/* Top padding compensates for the fixed navbar height (h-20 = 80px) */}
          <main className="pt-20">
            <Hero />
            <SocialProof />
            <Problem />
            <Solution />
            <RoiCalculator />
            <VideoWalkthrough />
            <Features />
            <HowItWorks />
            <Pricing />
            <FAQ />
            <FinalCTA />
          </main>
          <Footer />
        </SmoothScroll>
      </div>
    </LeadDialogProvider>
  );
}
