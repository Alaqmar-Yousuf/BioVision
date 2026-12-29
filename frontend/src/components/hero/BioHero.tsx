"use client";

import React, { useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useScroll, useTransform, useReducedMotion } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import { MaskLine } from "@/components/motion/MaskLine";

interface BioHeroProps {
  onAnalyzeLeaf: () => void;
  onExploreCoverage?: () => void;
  onViewMetrics?: () => void;
}

export const BioHero: React.FC<BioHeroProps> = ({ onAnalyzeLeaf }) => {
  const prefersReducedMotion = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });

  const imageY = useTransform(scrollYProgress, [0, 1], ["0%", "12%"]);

  return (
    <section
      ref={sectionRef}
      aria-labelledby="hero-heading"
      className="relative w-full min-h-[92svh] md:min-h-[100svh] bg-[#050D09] text-[#FCFBF7] overflow-hidden -mt-16 md:-mt-20 flex flex-col justify-between"
    >
      {/* Full-Bleed Macro Botanical Photography (75-85% visual dominance) */}
      <motion.div
        aria-hidden="true"
        style={prefersReducedMotion ? undefined : { y: imageY }}
        initial={prefersReducedMotion ? false : { opacity: 0, scale: 1.04 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
        className="absolute inset-0 pointer-events-none select-none will-change-transform"
      >
        <Image
          src="/hero/editorial-botanical-hero.webp"
          alt="Macro photograph of a dark emerald botanical leaf with illuminated venation and dew droplets"
          fill
          priority
          sizes="100vw"
          className="object-cover object-[72%_38%] md:object-[66%_center] lg:object-center"
        />

        {/* Subtle directional scrims for editorial legibility without hiding the leaf */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#050D09]/88 via-[#050D09]/35 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#050D09] via-[#050D09]/30 to-[#050D09]/45 md:via-transparent md:to-[#050D09]/35" />
      </motion.div>

      {/* Top Editorial Identity Bar (clears fixed navbar cleanly) */}
      <div className="relative z-10 max-w-[1440px] w-full mx-auto px-6 sm:px-10 lg:px-16 pt-24 md:pt-28">
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
          className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#FCFBF7]/10"
        >
          <span className="font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.22em] text-[#FCFBF7]/75">
            BioVision &middot; Editorial Field Monograph
          </span>

          <span className="hidden sm:inline font-mono text-[10px] uppercase tracking-[0.22em] text-[#B6F25B]/85">
            Computer Vision &middot; Botanical Intelligence
          </span>
        </motion.div>
      </div>

      {/* Asymmetrical Lower-Left Editorial Typography & Minimal CTAs */}
      <div className="relative z-10 max-w-[1440px] w-full mx-auto px-6 sm:px-10 lg:px-16 pt-16 sm:pt-24 pb-10 sm:pb-14 lg:pb-16 flex flex-col md:flex-row md:items-end justify-between gap-10">
        <div className="max-w-3xl space-y-6 sm:space-y-8">
          <h1
            id="hero-heading"
            className="font-display font-light text-[clamp(3.15rem,7.6vw,6.85rem)] leading-[0.94] tracking-[-0.03em] text-[#FCFBF7]"
          >
            <MaskLine delay={0.08}>Every leaf</MaskLine>
            <br />
            <MaskLine delay={0.18} className="italic text-[#FCFBF7]/95">
              tells a story.
            </MaskLine>
          </h1>

          <motion.p
            initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="font-sans text-[15px] sm:text-[17px] text-[#FCFBF7]/80 max-w-[28rem] leading-[1.65]"
          >
            Reveal what the human eye cannot see. Discover plant diseases through the power
            of artificial intelligence.
          </motion.p>

          {/* Minimal, Architectural CTA Pair */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-wrap items-center gap-6 pt-1"
          >
            <button
              type="button"
              onClick={onAnalyzeLeaf}
              className="group inline-flex items-center gap-3 min-h-[44px] px-6 py-3 rounded-sm bg-[#FCFBF7] text-[#050D09] hover:bg-[#B6F25B] font-mono text-xs uppercase tracking-[0.14em] font-semibold transition-colors duration-200 cursor-pointer focus-ring"
            >
              <span>Analyze a Leaf</span>
              <ArrowUpRight
                className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                aria-hidden="true"
              />
            </button>

            <Link
              href="/crops"
              className="group inline-flex items-center gap-2 min-h-[44px] px-1 font-mono text-xs uppercase tracking-[0.14em] text-[#FCFBF7]/90 hover:text-[#B6F25B] border-b border-[#FCFBF7]/30 hover:border-[#B6F25B] transition-colors duration-200 focus-ring"
            >
              <span>Explore 27 Crops</span>
              <ArrowUpRight
                className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                aria-hidden="true"
              />
            </Link>
          </motion.div>
        </div>

        {/* Bottom-Right Discreet Technical Detail & Subtle Scroll Indicator */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.4 }}
          className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-end gap-4 pt-4 md:pt-0 border-t border-[#FCFBF7]/10 md:border-none"
        >
          <span className="sm:hidden font-mono text-[9px] uppercase tracking-[0.18em] text-[#B6F25B]/85">
            Computer Vision &middot; Botanical Intelligence
          </span>

          <div className="flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.2em] text-[#FCFBF7]/60">
            <span>Scroll</span>
            <span
              aria-hidden="true"
              className="relative w-8 h-[1px] bg-[#FCFBF7]/25 overflow-hidden"
            >
              {!prefersReducedMotion && (
                <motion.span
                  animate={{ x: ["-100%", "100%"] }}
                  transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
                  className="absolute inset-0 bg-[#B6F25B]"
                />
              )}
            </span>
          </div>
        </motion.div>
      </div>
    </section>
  );
};
