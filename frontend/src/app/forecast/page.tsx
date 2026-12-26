"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, FileText } from "lucide-react";
import { YieldTab } from "@/components/tabs/YieldTab";
import { Button } from "@/components/ui/Button";
import { useAppStore } from "@/store/useAppStore";
import type { YieldResponse } from "@/types";

export default function ForecastPage() {
  const preselectedCrop = useAppStore((s) => s.preselectedCrop);
  const yieldData = useAppStore((s) => s.yieldData);
  const setYield = useAppStore((s) => s.setYield);

  const handleYieldComplete = (result: YieldResponse) => {
    setYield(result);
  };

  return (
    <div className="w-full flex flex-col flex-1">
      <YieldTab
        onYieldComplete={handleYieldComplete}
        preselectedCrop={preselectedCrop}
      />

      {/* Callout when yield forecast is ready */}
      {yieldData && (
        <div className="w-full bg-[#F4F0E6] bg-cream-grain pb-14 px-6 sm:px-10 lg:px-14">
          <div className="max-w-[1380px] mx-auto p-6 rounded-[20px] bg-[#0C1F17] text-[#F4F1E8] flex flex-col sm:flex-row items-center justify-between gap-4 shadow-[0_20px_50px_-20px_rgba(12,31,23,0.45)]">
            <div className="space-y-1 text-center sm:text-left">
              <span className="font-mono text-[10px] text-[#B6F25B] uppercase tracking-[0.16em] block">
                Forecast Saved to Session
              </span>
              <p className="text-sm text-[#F4F1E8]">
                Predicted yield:{" "}
                <strong className="text-[#B6F25B] font-mono tabular-nums">
                  {yieldData.predicted_yield_tonnes_ha.toFixed(2)} t/ha
                </strong>{" "}
                for {yieldData.inputs?.Item} ({yieldData.inputs?.Area}).
              </p>
            </div>
            <Link href="/reports" className="shrink-0">
              <Button variant="primary" size="md" className="group gap-2 bg-[#B6F25B] text-[#07120D] font-semibold">
                <FileText className="w-4 h-4" />
                <span>Open Combined Report</span>
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
              </Button>
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
