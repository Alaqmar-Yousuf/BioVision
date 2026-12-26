"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { Activity, Layers, TrendingUp, ArrowUpRight } from "lucide-react";
import { Reveal } from "@/components/motion/Reveal";
import { MaskLine } from "@/components/motion/MaskLine";

const CAPABILITIES = [
  {
    index: "01",
    icon: Activity,
    title: "Neural Vision Diagnosis",
    subtitle: "EfficientNet-B0 Classifier",
    description:
      "Multi-class foliar pathology recognition spanning 62 disease and healthy conditions across 20 active botanical crop species, trained with an 80/10/10 holdout split.",
    meta: "4,249 holdout test leaves",
    href: "/diagnosis",
    cta: "Launch Diagnosis",
  },
  {
    index: "02",
    icon: Layers,
    title: "Grad-CAM Saliency",
    subtitle: "Visual Explainability",
    description:
      "Gradient-weighted class activation mapping from the penultimate top_conv (7×7×320) layer reveals the exact symptomatic cellular regions behind every prediction.",
    meta: "96.6% Top-1 · 0.969 Macro F1",
    href: "/metrics",
    cta: "Inspect Model Telemetry",
  },
  {
    index: "03",
    icon: TrendingUp,
    title: "FAO Yield Forecasting",
    subtitle: "Macro Harvest Regression",
    description:
      "Country-level harvest projection powered by Random Forest regression trained on 31,621 UN FAOSTAT records (1990–2013) covering 98 countries and 26 separate yield-model crops.",
    meta: "R² 0.9022 · 26 FAO crops",
    href: "/forecast",
    cta: "Open Forecaster",
  },
];

export const CapabilitiesSection: React.FC = () => {
  return (
    <section
      id="capabilities"
      className="relative w-full bg-[#F4F0E6] bg-cream-grain text-[#0C1F17] py-24 sm:py-32 px-6 sm:px-10 lg:px-14 border-t border-[#0C1F17]/10"
    >
      <div className="max-w-[1380px] mx-auto space-y-16 lg:space-y-20">
        {/* Top Editorial Asymmetrical Split with Herbarium Photograph */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-end">
          <div className="lg:col-span-6 space-y-5">
            <div className="flex items-center gap-3">
              <span className="w-6 h-[1px] bg-[#4D8B12]" aria-hidden="true" />
              <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#355243]">
                Core Platform Disciplines
              </span>
            </div>
            <h2 className="font-display font-light text-[clamp(2.4rem,4.6vw,4rem)] leading-[1.04] tracking-[-0.02em] text-[#0C1F17]">
              <MaskLine>Built for Clarity</MaskLine>
              <br />
              <MaskLine className="italic text-[#2B533C]">From Leaf to Harvest.</MaskLine>
            </h2>
            <p className="font-sans text-base text-[#425B4F] max-w-xl leading-relaxed">
              Every prediction in BioVision pairs computer vision diagnostics with transparent
              spatial attribution and real-world historical yield context.
            </p>
          </div>

          <Reveal delay={0.12} yOffset={24} className="lg:col-span-6">
            <div className="relative aspect-[16/9] w-full overflow-hidden rounded-[22px] border border-[#0C1F17]/10 shadow-[0_24px_55px_-28px_rgba(12,31,23,0.4)]">
              <Image
                src="/hero/herbarium-editorial.jpg"
                alt="Editorial overhead photograph of three botanical leaf specimens resting on warm cream linen paper"
                fill
                sizes="(max-width: 1024px) 100vw, 660px"
                className="object-cover"
              />
              <div className="absolute bottom-3.5 left-4 px-3 py-1 rounded-full bg-[#F4F0E6]/92 border border-[#0C1F17]/10 font-mono text-[10px] uppercase tracking-[0.14em] text-[#284235] backdrop-blur-sm">
                Herbarium Specimen Study
              </div>
            </div>
          </Reveal>
        </div>

        {/* Three Redistributed Feature Pillars — Clean Editorial Hairline Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 border-t border-[#0C1F17]/15">
          {CAPABILITIES.map((cap, idx) => {
            const Icon = cap.icon;
            return (
              <Reveal
                key={cap.index}
                delay={idx * 0.08}
                yOffset={22}
                className={`group flex flex-col justify-between pt-8 pb-6 md:py-10 ${
                  idx > 0
                    ? "border-t md:border-t-0 md:border-l border-[#0C1F17]/15 md:pl-8 lg:pl-10"
                    : ""
                } ${idx < CAPABILITIES.length - 1 ? "md:pr-8 lg:pr-10" : ""}`}
              >
                <div className="space-y-5">
                  {/* Index + Icon Row */}
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs text-[#4D8B12] font-semibold tracking-[0.12em]">
                      {cap.index}
                    </span>
                    <div className="w-10 h-10 rounded-full border border-[#0C1F17]/14 bg-[#EAE4D6] flex items-center justify-center text-[#0C1F17] transition-colors group-hover:bg-[#B6F25B] group-hover:border-[#0C1F17]/20">
                      <Icon className="w-4 h-4" />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#526B5D]">
                      {cap.subtitle}
                    </div>
                    <h3 className="font-display text-2xl sm:text-[28px] font-normal text-[#0C1F17] leading-tight">
                      {cap.title}
                    </h3>
                  </div>

                  <p className="font-sans text-sm text-[#425B4F] leading-relaxed">
                    {cap.description}
                  </p>
                </div>

                {/* Grounded Metric + Direct Action */}
                <div className="mt-8 pt-4 border-t border-[#0C1F17]/10 flex items-center justify-between gap-4">
                  <span className="font-mono text-[11px] text-[#355243]">
                    {cap.meta}
                  </span>
                  <Link
                    href={cap.href}
                    className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold uppercase tracking-[0.1em] text-[#0C1F17] hover:text-[#3A6A0C] transition-colors shrink-0"
                  >
                    <span>{cap.cta}</span>
                    <ArrowUpRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </Link>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
};
