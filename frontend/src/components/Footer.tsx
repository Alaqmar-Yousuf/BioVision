"use client";

import React from "react";
import Link from "next/link";
import { ArrowUp, ExternalLink } from "lucide-react";
import { BioVisionWordmark, BotanicalDivider } from "@/components/brand/BioVisionMark";

export function Footer() {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer className="w-full border-t border-[rgba(182,242,91,0.1)] bg-[#050E0A] text-[#B1C2B6] pt-14 pb-24 md:pb-12 px-6 sm:px-10 lg:px-14 relative z-10 print:hidden">
      <div className="max-w-[1380px] mx-auto space-y-10">
        {/* Top Row: Brand Identity & Route Navigation */}
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-10">
          <div className="space-y-4 max-w-sm">
            <Link href="/" className="inline-flex focus-ring rounded-lg" aria-label="BioVision Home">
              <BioVisionWordmark markSize={34} variant="badge" showTagline />
            </Link>
            <p className="text-xs text-[#A7BDB0] font-sans leading-relaxed">
              Plant-disease detection across 20 active crops (62 classes) with Grad-CAM
              explainability, paired with a separate UN FAOSTAT yield-forecast model
              covering 26 crops across 98 countries.
            </p>
          </div>

          {/* Route Links */}
          <div className="flex flex-wrap gap-x-10 gap-y-6 font-mono text-xs">
            <div className="space-y-2.5">
              <span className="text-[10px] uppercase tracking-[0.18em] text-[#7C9284] block">
                Explore
              </span>
              <nav className="flex flex-col gap-2" aria-label="Explore navigation">
                <Link href="/" className="hover:text-[#F4F1E8] transition-colors">
                  Overview
                </Link>
                <Link href="/crops" className="hover:text-[#F4F1E8] transition-colors">
                  Crop Coverage
                </Link>
              </nav>
            </div>

            <div className="space-y-2.5">
              <span className="text-[10px] uppercase tracking-[0.18em] text-[#7C9284] block">
                AI Workbench
              </span>
              <nav className="flex flex-col gap-2" aria-label="Workbench navigation">
                <Link href="/diagnosis" className="hover:text-[#F4F1E8] transition-colors">
                  Disease Diagnosis
                </Link>
                <Link href="/forecast" className="hover:text-[#F4F1E8] transition-colors">
                  Yield Forecast
                </Link>
                <Link href="/reports" className="hover:text-[#F4F1E8] transition-colors">
                  Agronomic Reports
                </Link>
                <Link href="/metrics" className="hover:text-[#F4F1E8] transition-colors">
                  Model Metrics
                </Link>
              </nav>
            </div>

            <div className="space-y-2.5">
              <span className="text-[10px] uppercase tracking-[0.18em] text-[#7C9284] block">
                Source &amp; Data
              </span>
              <div className="flex flex-col gap-2">
                <a
                  href="https://github.com/Alaqmar-Yousuf/BioVision"
                  target="_blank"
                  rel="noreferrer noopener"
                  className="hover:text-[#B6F25B] transition-colors inline-flex items-center gap-1.5"
                >
                  <span>GitHub Repository</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
                <a
                  href="https://www.fao.org/faostat"
                  target="_blank"
                  rel="noreferrer noopener"
                  className="hover:text-[#B6F25B] transition-colors inline-flex items-center gap-1.5"
                >
                  <span>UN FAOSTAT</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Signature Botanical Vein Divider */}
        <BotanicalDivider tone="dark" />

        {/* Bottom Row: Copyright & Smooth Back to Top */}
        <div className="flex flex-wrap items-center justify-between gap-4 text-xs font-mono">
          <div className="flex flex-wrap items-center gap-2 text-[#7C9284]">
            <span>&copy; {new Date().getFullYear()} BioVision</span>
            <span aria-hidden="true">&middot;</span>
            <span>Decision-support research tool</span>
            <span aria-hidden="true">&middot;</span>
            <span>MIT License</span>
          </div>

          <button
            type="button"
            onClick={scrollToTop}
            className="px-3.5 py-2 rounded-full border border-[#F4F1E8]/12 hover:border-[#B6F25B]/45 hover:text-[#F4F1E8] text-[#A7BDB0] transition-colors cursor-pointer focus-ring inline-flex items-center gap-1.5"
            aria-label="Scroll back to top"
          >
            <span className="text-[10px] uppercase tracking-[0.12em]">Top</span>
            <ArrowUp className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </footer>
  );
}
