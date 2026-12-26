"use client";

import React from "react";
import Link from "next/link";
import { Scan, TrendingUp, Cpu } from "lucide-react";
import { Reveal } from "@/components/motion/Reveal";
import { Button } from "@/components/ui/Button";

export const FinalCtaSection: React.FC = () => {
  return (
    <section className="relative w-full py-20 md:py-28 px-6 sm:px-10 lg:px-14 bg-[#07120D] border-t border-[rgba(182,242,91,0.1)]">
      <div className="max-w-5xl mx-auto">
        <Reveal yOffset={24}>
          <div className="p-8 sm:p-14 rounded-3xl bg-[#F4F0E6] text-[#0C1F17] border border-[#0C1F17]/10 text-center space-y-6 shadow-[0_28px_68px_-22px_rgba(2,8,5,0.75)]">
            <div className="space-y-3">
              <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#355243] font-semibold inline-flex items-center justify-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-[#4D8B12]" />
                BioVision AI Workbench
              </span>
              <h2 className="text-3xl sm:text-5xl font-display font-light text-[#0C1F17] tracking-tight leading-[1.06]">
                Ready to Analyze Your Leaf Specimen?
              </h2>
              <p className="text-sm sm:text-base text-[#425B4F] font-sans max-w-xl mx-auto leading-relaxed">
                Upload a leaf photograph to inspect EfficientNet-B0 pathology predictions with
                Grad-CAM saliency maps, or run a UN FAOSTAT regional yield forecast.
              </p>
            </div>

            <div className="pt-3 flex flex-wrap items-center justify-center gap-3.5">
              <Link href="/diagnosis">
                <Button
                  variant="primary"
                  size="lg"
                  className="group gap-2.5 px-7 bg-[#0C1F17] text-[#F4F0E6] hover:bg-[#173628] shadow-none"
                >
                  <Scan className="w-4 h-4 text-[#B6F25B]" />
                  <span>Analyze a Leaf</span>
                </Button>
              </Link>
              <Link href="/forecast">
                <Button
                  variant="outline"
                  size="lg"
                  className="gap-2 text-xs font-mono border-[#0C1F17]/25 text-[#0C1F17] hover:border-[#0C1F17] hover:bg-[#0C1F17]/5 shadow-none"
                >
                  <TrendingUp className="w-4 h-4 text-[#2D5E0D]" />
                  <span>Forecast Yield</span>
                </Button>
              </Link>
              <Link href="/metrics">
                <Button
                  variant="ghost"
                  size="lg"
                  className="gap-2 text-xs font-mono text-[#355243] hover:text-[#0C1F17] hover:bg-[#0C1F17]/5"
                >
                  <Cpu className="w-4 h-4" />
                  <span>Model Metrics</span>
                </Button>
              </Link>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
};
