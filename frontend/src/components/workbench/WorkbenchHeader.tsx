"use client";

import React from "react";
import Link from "next/link";
import { useAppStore } from "@/store/useAppStore";

interface WorkbenchHeaderProps {
  eyebrow: string;
  title: string;
  titleAccent?: string;
  description: string;
  badge?: React.ReactNode;
}

export const WorkbenchHeader: React.FC<WorkbenchHeaderProps> = ({
  eyebrow,
  title,
  titleAccent,
  description,
  badge,
}) => {
  const diagnosisData = useAppStore((s) => s.diagnosisData);
  const yieldData = useAppStore((s) => s.yieldData);

  return (
    <header className="relative w-full bg-[#07120D] text-[#F4F1E8] overflow-hidden border-b border-[#F4F1E8]/10">
      {/* Subtle forest depth glow matching BioHero */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-32 right-0 w-[520px] h-[360px] rounded-full bg-[radial-gradient(circle,rgba(32,76,52,0.38)_0%,rgba(7,18,13,0)_70%)] blur-3xl"
      />

      <div className="relative z-10 max-w-[1380px] mx-auto px-6 sm:px-10 lg:px-14 pt-8 sm:pt-10 pb-10 sm:pb-12 space-y-6">
        {/* Compact Breadcrumb + Session Readiness Strip (no duplicate navbar) */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="w-7 h-[1px] bg-[#B6F25B]" aria-hidden="true" />
            <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#B6F25B]">
              {eyebrow}
            </span>
          </div>

          <div className="flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.14em] text-[#8EA496]">
            <Link
              href="/diagnosis"
              className="inline-flex items-center gap-1.5 hover:text-[#F4F1E8] transition-colors"
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  diagnosisData ? "bg-[#B6F25B]" : "bg-[#F4F1E8]/20"
                }`}
              />
              <span>Diagnosis {diagnosisData ? "Ready" : "Empty"}</span>
            </Link>
            <span aria-hidden="true" className="text-[#F4F1E8]/20">
              /
            </span>
            <Link
              href="/forecast"
              className="inline-flex items-center gap-1.5 hover:text-[#F4F1E8] transition-colors"
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  yieldData ? "bg-[#B6F25B]" : "bg-[#F4F1E8]/20"
                }`}
              />
              <span>Forecast {yieldData ? "Ready" : "Empty"}</span>
            </Link>
          </div>
        </div>

        {/* Editorial Tool Heading */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-3 max-w-3xl">
            <h1 className="font-display font-light text-[clamp(2.35rem,4.6vw,4rem)] leading-[1.03] tracking-[-0.025em] text-[#F4F1E8]">
              {title}
              {titleAccent && (
                <>
                  {" "}
                  <span className="italic text-[#B6F25B]">{titleAccent}</span>
                </>
              )}
            </h1>
            <p className="font-sans text-[15px] sm:text-base text-[#B1C2B6] leading-relaxed max-w-2xl">
              {description}
            </p>
          </div>

          {badge && <div className="shrink-0">{badge}</div>}
        </div>
      </div>
    </header>
  );
};
