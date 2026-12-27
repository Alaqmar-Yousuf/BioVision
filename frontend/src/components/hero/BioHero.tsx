"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { ArrowUpRight, Scan, Sprout } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { CountUp } from "@/components/ui/CountUp";
import { MaskLine } from "@/components/motion/MaskLine";

interface BioHeroProps {
  onAnalyzeLeaf: () => void;
  onExploreCoverage: () => void;
  onViewMetrics?: () => void;
}

export const BioHero: React.FC<BioHeroProps> = ({
  onAnalyzeLeaf,
  onExploreCoverage,
}) => {
  const prefersReducedMotion = useReducedMotion();

  const verifiedStats = [
    { value: 62, suffix: "", label: "Disease Classes" },
    { value: 20, suffix: "", label: "Vision Active Crops" },
    { value: 7, suffix: "", label: "Vision Coming Soon" },
    { value: 96.6, decimals: 1, suffix: "%", label: "Holdout Accuracy" },
  ];

  const handleExploreClick = () => {
    onExploreCoverage();
  };

  return (
    <section className="relative w-full bg-[#07120D] text-[#F4F1E8] overflow-hidden pt-6 md:pt-10 pb-16 md:pb-24 px-6 sm:px-10 lg:px-14">
      {/* Quiet ambient forest depth gradient */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 right-0 w-[680px] h-[680px] rounded-full bg-[radial-gradient(circle,rgba(32,76,52,0.45)_0%,rgba(7,18,13,0)_68%)] blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-0 w-[520px] h-[420px] rounded-full bg-[radial-gradient(circle,rgba(182,242,91,0.05)_0%,rgba(7,18,13,0)_70%)] blur-3xl"
      />

      <div className="relative z-10 max-w-[1380px] mx-auto">
        {/* Editorial Split-Screen Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 xl:gap-16 items-center">
          {/* LEFT: Editorial Typography & CTAs */}
          <div className="lg:col-span-6 space-y-8 lg:pr-4">
            {/* Small BioVision Category Label */}
            <motion.div
              initial={prefersReducedMotion ? undefined : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
              className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#0B1B14] border border-[#B6F25B]/20"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-[#B6F25B]" aria-hidden="true" />
              <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#B6F25B]">
                BioVision &middot; Agricultural AI Platform
              </span>
            </motion.div>

            {/* Large Editorial Serif Headline */}
            <h1 className="font-display font-light text-[clamp(3.2rem,6.4vw,5.75rem)] leading-[0.98] tracking-[-0.025em] text-[#F4F1E8]">
              <MaskLine delay={0.05}>See Beyond</MaskLine>
              <br />
              <MaskLine delay={0.14} className="italic text-[#B6F25B]">
                the Leaf.
              </MaskLine>
            </h1>

            {/* Concise Product Description */}
            <motion.p
              initial={prefersReducedMotion ? undefined : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.18, ease: [0.22, 1, 0.36, 1] }}
              className="font-sans text-base sm:text-lg text-[#B1C2B6] max-w-[34rem] leading-[1.65]"
            >
              Foliar disease detection across 20 active crops (62 classes) with Grad-CAM
              explainability, alongside a separate UN FAOSTAT yield forecast model covering
              26 crops across 98 countries.
            </motion.p>

            {/* Primary & Secondary CTAs */}
            <motion.div
              initial={prefersReducedMotion ? undefined : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.26, ease: [0.22, 1, 0.36, 1] }}
              className="flex flex-wrap items-center gap-4 pt-2"
            >
              <Button
                variant="primary"
                size="lg"
                onClick={onAnalyzeLeaf}
                className="group bg-[#B6F25B] text-[#07120D] hover:bg-[#c5f678] px-7 py-3.5 text-sm font-semibold shadow-[0_10px_30px_rgba(182,242,91,0.18)]"
              >
                <Scan className="w-4 h-4 transition-transform group-hover:scale-110" />
                <span>Analyze a Leaf</span>
              </Button>

              <Button
                variant="outline"
                size="lg"
                onClick={handleExploreClick}
                className="group border-[#F4F1E8]/20 text-[#F4F1E8] hover:border-[#B6F25B]/55 hover:bg-[#F4F1E8]/[0.05] px-7 py-3.5 text-sm"
              >
                <Sprout className="w-4 h-4 text-[#B6F25B]" />
                <span>Explore Crops</span>
              </Button>
            </motion.div>

            {/* Grounded Verified Figures — Hairline Editorial Strip */}
            <motion.div
              initial={prefersReducedMotion ? undefined : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.75, delay: 0.34, ease: [0.22, 1, 0.36, 1] }}
              className="pt-8 mt-6 border-t border-[#F4F1E8]/12 grid grid-cols-2 sm:grid-cols-4 gap-x-6 gap-y-5"
            >
              {verifiedStats.map((stat) => (
                <div key={stat.label} className="space-y-1">
                  <div className="font-display text-2xl sm:text-3xl font-light text-[#F4F1E8] tabular-nums tracking-tight">
                    <CountUp
                      end={stat.value}
                      decimals={stat.decimals || 0}
                      suffix={stat.suffix}
                    />
                  </div>
                  <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#8EA496]">
                    {stat.label}
                  </div>
                </div>
              ))}
            </motion.div>
          </div>

          {/* RIGHT: Botanical Macro Photography + Subtle Analysis Indicators + Floating Diagnosis Card */}
          <div className="lg:col-span-6 relative">
            <motion.div
              initial={prefersReducedMotion ? undefined : { opacity: 0, scale: 0.97, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.85, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
              className="relative w-full max-w-[540px] mx-auto lg:ml-auto lg:mr-0"
            >
              {/* Soft outer botanical frame */}
              <div className="relative aspect-[3/4] w-full overflow-hidden rounded-[28px] border border-[#F4F1E8]/14 bg-[#0B1B14] shadow-[0_32px_80px_-24px_rgba(2,8,5,0.9)]">
                <Image
                  src="/hero/botanical-leaf-hero.jpg"
                  alt="Macro editorial photograph of a lush green botanical leaf with dew droplets against a deep forest background"
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 540px"
                  className="object-cover object-center transition-transform duration-1000 ease-out hover:scale-[1.025]"
                />

                {/* Subtle editorial vignette for crisp edge indicators */}
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#07120D]/70 via-transparent to-[#07120D]/25 pointer-events-none"
                />

                {/* Delicate optical vertical sweep suggesting active analysis */}
                {!prefersReducedMotion && (
                  <div
                    aria-hidden="true"
                    className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-transparent via-[#B6F25B]/10 to-transparent animate-leaf-sweep pointer-events-none"
                  />
                )}

                {/* Corner Viewfinder Brackets (Botanical Instrument Precision) */}
                <span
                  aria-hidden="true"
                  className="absolute top-5 left-5 w-4 h-4 border-t border-l border-[#B6F25B]/60 rounded-tl-sm pointer-events-none"
                />
                <span
                  aria-hidden="true"
                  className="absolute top-5 right-5 w-4 h-4 border-t border-r border-[#B6F25B]/60 rounded-tr-sm pointer-events-none"
                />
                <span
                  aria-hidden="true"
                  className="absolute bottom-5 right-5 w-4 h-4 border-b border-r border-[#B6F25B]/45 rounded-br-sm pointer-events-none"
                />

                {/* Top-right restrained model tag */}
                <div className="absolute top-6 right-7 flex items-center gap-2 px-3 py-1 rounded-full bg-[#07120D]/68 border border-[#F4F1E8]/15 backdrop-blur-md">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#B6F25B]" />
                  <span className="font-mono text-[10px] tracking-[0.14em] uppercase text-[#F4F1E8]/90">
                    EfficientNet-B0 &middot; top_conv
                  </span>
                </div>

                {/* Subtle Focal Reticle on Leaf Midrib Vein */}
                <div
                  aria-hidden="true"
                  className="absolute top-[43%] left-[52%] -translate-x-1/2 -translate-y-1/2 pointer-events-none"
                >
                  <span
                    className={`block w-14 h-14 rounded-full border border-[#B6F25B]/55 ${
                      prefersReducedMotion ? "" : "animate-reticle"
                    }`}
                  />
                  <span className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-[#B6F25B] shadow-[0_0_12px_rgba(182,242,91,0.85)]" />
                  <span className="hidden sm:inline-flex items-center gap-1.5 absolute left-16 top-1/2 -translate-y-1/2 px-2.5 py-1 rounded-full bg-[#07120D]/75 border border-[#B6F25B]/30 backdrop-blur-md font-mono text-[9px] uppercase tracking-[0.14em] text-[#B6F25B] whitespace-nowrap">
                    Vascular Focus &middot; 224&times;224
                  </span>
                </div>
              </div>

              {/* Floating AI Diagnosis Preview Card (Natural Cream Surface for High Editorial Contrast) */}
              <motion.div
                initial={prefersReducedMotion ? undefined : { opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.75, delay: 0.38, ease: [0.22, 1, 0.36, 1] }}
                className="relative sm:absolute sm:-left-4 lg:-left-10 xl:-left-12 sm:bottom-8 mt-4 sm:mt-0 w-full sm:w-[292px] rounded-2xl bg-[#F4F0E6] text-[#0C1F17] p-5 border border-[#0C1F17]/10 shadow-[0_24px_60px_-15px_rgba(2,8,5,0.65)]"
              >
                <div className="flex items-center justify-between pb-3 border-b border-[#0C1F17]/10">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-[#4D8B12]" />
                    <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#355243] font-semibold">
                      Sample Taxonomy Card
                    </span>
                  </div>
                  <span className="font-mono text-[9px] uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#0C1F17]/[0.07] text-[#355243]">
                    Preview
                  </span>
                </div>

                <div className="pt-3.5 space-y-2.5">
                  <div>
                    <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#526B5D]">
                      Solanum lycopersicum &middot; Tomato
                    </div>
                    <h2 className="font-display text-2xl font-normal text-[#0C1F17] leading-tight mt-0.5">
                      Early Blight
                    </h2>
                    <p className="font-mono text-[11px] italic text-[#526B5D]">
                      Alternaria solani
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-2 text-[11px] font-mono">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#B6F25B]/45 text-[#142E1D] font-medium">
                      Fungal Class
                    </span>
                    <span className="text-[#425B4F]">Grad-CAM Ready</span>
                  </div>
                </div>

                <Link
                  href="/diagnosis"
                  className="mt-4 pt-3 border-t border-[#0C1F17]/10 flex items-center justify-between text-xs font-medium text-[#0C1F17] hover:text-[#3A6A0C] transition-colors group"
                >
                  <span>Inspect with your own leaf</span>
                  <ArrowUpRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </Link>
              </motion.div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
};
