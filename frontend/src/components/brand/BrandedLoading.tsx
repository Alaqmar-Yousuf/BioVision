import React from "react";
import { BioVisionMark } from "@/components/brand/BioVisionMark";

interface BrandedLoadingProps {
  label: string;
  variant?: "default" | "crops" | "diagnosis" | "forecast" | "reports" | "metrics";
}

export const BrandedLoading: React.FC<BrandedLoadingProps> = ({
  label,
  variant = "default",
}) => {
  return (
    <div role="status" aria-live="polite" className="w-full flex flex-col flex-1">
      {/* Deep Forest Header Skeleton */}
      <div className="w-full bg-[#07120D] border-b border-[#F4F1E8]/10 px-6 sm:px-10 lg:px-14 py-10 sm:py-12">
        <div className="max-w-[1380px] mx-auto space-y-6">
          <div className="flex items-center gap-3">
            <BioVisionMark size={28} variant="badge" className="animate-pulse" />
            <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#B6F25B]">
              {label}
            </span>
          </div>
          <div className="space-y-3 max-w-xl animate-pulse">
            <div className="h-10 w-3/4 rounded-xl bg-[#F4F1E8]/[0.06]" />
            <div className="h-4 w-full rounded-lg bg-[#F4F1E8]/[0.05]" />
          </div>
        </div>
      </div>

      {/* Natural Cream Body Skeleton */}
      <div className="flex-1 w-full bg-[#F4F0E6] bg-cream-grain px-6 sm:px-10 lg:px-14 py-10 sm:py-14">
        <div className="max-w-[1380px] mx-auto animate-pulse">
          {variant === "crops" ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {Array.from({ length: 8 }).map((_, i) => (
                <div
                  key={i}
                  className="aspect-[4/5] rounded-[22px] bg-[#FAF7F0] border border-[#0C1F17]/10"
                />
              ))}
            </div>
          ) : variant === "metrics" ? (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
                {Array.from({ length: 4 }).map((_, i) => (
                  <div
                    key={i}
                    className="h-32 rounded-[20px] bg-[#FAF7F0] border border-[#0C1F17]/10"
                  />
                ))}
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-7 h-80 rounded-[24px] bg-[#FAF7F0] border border-[#0C1F17]/10" />
                <div className="lg:col-span-5 h-80 rounded-[24px] bg-[#FAF7F0] border border-[#0C1F17]/10" />
              </div>
            </div>
          ) : variant === "reports" ? (
            <div className="h-[480px] rounded-[24px] bg-[#FAF7F0] border border-[#0C1F17]/10" />
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              <div className="lg:col-span-5 h-[380px] rounded-[24px] bg-[#FAF7F0] border border-[#0C1F17]/10" />
              <div className="lg:col-span-7 h-[380px] rounded-[24px] bg-[#FAF7F0] border border-[#0C1F17]/10" />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
