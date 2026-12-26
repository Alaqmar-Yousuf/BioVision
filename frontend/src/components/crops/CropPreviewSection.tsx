"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { CROPS_CATALOG } from "@/data/crops_catalog";
import { getCropPhoto } from "@/data/crop_images";
import { MaskLine } from "@/components/motion/MaskLine";

const FEATURED_NAMES = ["Tomato", "Rice", "Soybean", "Barley"] as const;

const COUNTS = {
  total: CROPS_CATALOG.length,
  active: CROPS_CATALOG.filter((c) => c.status === "active").length,
  upcoming: CROPS_CATALOG.filter((c) => c.status === "roadmap").length,
  faoYield: CROPS_CATALOG.filter((c) => Boolean(c.faoItem)).length,
};

function getBotanicalName(name: string): string | null {
  const crop = CROPS_CATALOG.find((c) => c.name === name);
  const healthy = crop?.diseaseList.find(
    (d) => d.type === "Healthy" && d.scientific.startsWith("Asymptomatic ")
  );
  if (!healthy) return null;
  return healthy.scientific.replace(/^Asymptomatic\s+/, "").trim() || null;
}

export const CropPreviewSection: React.FC = () => {
  const prefersReducedMotion = useReducedMotion();

  const featuredCrops = FEATURED_NAMES.map((n) =>
    CROPS_CATALOG.find((c) => c.name === n)
  ).filter((c): c is NonNullable<typeof c> => Boolean(c));

  return (
    <section
      id="crop-coverage"
      aria-labelledby="crop-preview-heading"
      className="relative w-full py-20 sm:py-28 px-6 sm:px-10 lg:px-14 bg-[#F4F0E6] bg-cream-grain text-[#0C1F17] border-t border-[#0C1F17]/10"
    >
      <div className="max-w-[1380px] mx-auto space-y-12">
        {/* Compact Editorial Header + Link to Full /crops Directory */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
          <div className="space-y-4 max-w-2xl">
            <div className="flex items-center gap-3">
              <span className="w-7 h-[1px] bg-[#3E6B2F]" aria-hidden="true" />
              <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#355243]">
                The Agricultural Index
              </span>
            </div>

            <h2
              id="crop-preview-heading"
              className="font-display font-light text-[clamp(2.25rem,4.4vw,3.75rem)] leading-[1.03] tracking-[-0.02em] text-[#0C1F17]"
            >
              <MaskLine>Built Across</MaskLine>{" "}
              <MaskLine className="italic text-[#274F39]">Major Food Crops.</MaskLine>
            </h2>

            <p className="font-sans text-[15px] sm:text-base text-[#415A4E] leading-relaxed">
              {COUNTS.active} active disease-detection crops (62 classes), {COUNTS.upcoming}{" "}
              upcoming vision crops, and {COUNTS.faoYield} UN FAOSTAT yield-forecast crops.
              Explore the complete searchable directory on the Crops page.
            </p>
          </div>

          <Link
            href="/crops"
            className="group inline-flex items-center gap-2.5 px-6 py-3.5 rounded-full bg-[#0C1F17] text-[#F4F0E6] hover:bg-[#193B2C] font-mono text-xs uppercase tracking-[0.1em] font-semibold transition-colors shrink-0 self-start lg:self-auto"
          >
            <span>Explore All {COUNTS.total} Crops</span>
            <ArrowRight className="w-4 h-4 text-[#B6F25B] transition-transform group-hover:translate-x-1" />
          </Link>
        </div>

        {/* 4 Curated Specimen Preview Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
          {featuredCrops.map((crop, index) => {
            const isUpcoming = crop.status === "roadmap";
            const photoUrl = getCropPhoto(crop.name);
            const botanicalName = getBotanicalName(crop.name);
            const hasYield = Boolean(crop.faoItem);
            const classesCount = crop.classesCount ?? 0;

            return (
              <motion.div
                key={crop.name}
                initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
                whileInView={prefersReducedMotion ? undefined : { opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{
                  duration: prefersReducedMotion ? 0 : 0.45,
                  delay: prefersReducedMotion ? 0 : index * 0.06,
                  ease: [0.22, 1, 0.36, 1],
                }}
              >
                <Link
                  href="/crops"
                  className="group relative block aspect-[4/5] w-full rounded-[22px] overflow-hidden bg-[#0C1F17] shadow-[0_14px_34px_-18px_rgba(12,31,23,0.42)] hover:shadow-[0_26px_52px_-22px_rgba(12,31,23,0.56)] transition-shadow duration-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0C1F17] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F4F0E6]"
                >
                  <Image
                    src={photoUrl}
                    alt={`${crop.name} photograph`}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                    className={`object-cover object-center transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.06] ${
                      isUpcoming ? "saturate-[0.72] group-hover:saturate-100" : ""
                    }`}
                  />

                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-[linear-gradient(180deg,rgba(7,18,13,0.48)_0%,rgba(7,18,13,0.06)_40%,rgba(7,18,13,0.86)_100%)] pointer-events-none"
                  />

                  {/* Top Row */}
                  <div className="absolute top-4 inset-x-4 flex items-center justify-between gap-2">
                    <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#F4F1E8]/90">
                      {crop.category}
                    </span>

                    {isUpcoming ? (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#F4F0E6]/92 text-[#6B470D] font-mono text-[10px] font-semibold uppercase tracking-[0.1em]">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#B98220]" />
                        Coming Soon
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#07120D]/80 text-[#F4F1E8] font-mono text-[10px] uppercase tracking-[0.1em] border border-[#F4F1E8]/15">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#B6F25B]" />
                        Active
                      </span>
                    )}
                  </div>

                  {/* Bottom Caption */}
                  <div className="absolute inset-x-0 bottom-0 p-5 space-y-3">
                    <div className="flex items-end justify-between gap-3">
                      <div className="space-y-1 min-w-0">
                        {botanicalName && (
                          <p className="font-mono text-[11px] italic text-[#F4F1E8]/75 truncate">
                            {botanicalName}
                          </p>
                        )}
                        <h3 className="font-display font-light text-[28px] leading-[1.04] text-[#F4F1E8]">
                          {crop.name}
                        </h3>
                      </div>

                      <span
                        aria-hidden="true"
                        className="w-8 h-8 rounded-full bg-[#F4F0E6] text-[#0C1F17] flex items-center justify-center shrink-0 opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300"
                      >
                        <ArrowUpRight className="w-4 h-4" />
                      </span>
                    </div>

                    <div className="pt-2.5 border-t border-[#F4F1E8]/20 flex items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-[0.1em]">
                      <span className={isUpcoming ? "text-[#E7D8B8]" : "text-[#B6F25B]"}>
                        {isUpcoming
                          ? "Vision: Soon"
                          : `${classesCount} ${classesCount === 1 ? "class" : "classes"}`}
                      </span>
                      <span className="text-[#F4F1E8]/80">
                        {hasYield ? "FAO Yield Active" : "Vision Only"}
                      </span>
                    </div>
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
