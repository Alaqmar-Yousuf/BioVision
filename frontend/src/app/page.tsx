"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { IntroAnimation } from "@/components/motion/IntroAnimation";
import { BioHero } from "@/components/hero/BioHero";
import { CapabilitiesSection } from "@/components/story/CapabilitiesSection";
import { HowItThinksPinned } from "@/components/story/HowItThinksPinned";
import { CropPreviewSection } from "@/components/crops/CropPreviewSection";
import { FinalCtaSection } from "@/components/story/FinalCtaSection";

export default function Home() {
  const router = useRouter();

  return (
    <div className="w-full flex flex-col overflow-x-clip">
      {/* Brief Page-Load Brand Mark Intro (shown once per session) */}
      <IntroAnimation />

      {/* 1. Hero — Deep Forest Editorial Split-Screen */}
      <BioHero
        onAnalyzeLeaf={() => router.push("/diagnosis")}
        onExploreCoverage={() => router.push("/crops")}
        onViewMetrics={() => router.push("/metrics")}
      />

      {/* 2. Core Platform Disciplines — Natural Cream Surface */}
      <CapabilitiesSection />

      {/* 3. How It Works — Interactive 4-Stage Pipeline on Deep Forest Green */}
      <div className="relative w-full bg-[#07120D]">
        <HowItThinksPinned />
      </div>

      {/* 4. Crop Index Preview — 4 Featured Crops Linking to the Full /crops Directory */}
      <CropPreviewSection />

      {/* 5. Final Action Band — Direct Links to Diagnosis, Forecast & Model Metrics */}
      <FinalCtaSection />
    </div>
  );
}
