"use client";

import React, { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { motion, AnimatePresence } from "motion/react";
import { X, AlertCircle } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import type { DetailedCropInfo } from "@/data/crops_catalog";
import { getCropPhoto } from "@/data/crop_images";

interface CropDetailDialogProps {
  crop: DetailedCropInfo | null;
  isOpen: boolean;
  onClose: () => void;
  onDiagnoseCrop?: (cropName: string) => void;
}

export const CropDetailDialog: React.FC<CropDetailDialogProps> = ({
  crop,
  isOpen,
  onClose,
  onDiagnoseCrop,
}) => {
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  // Focus trap, body scroll lock & Escape key handler
  useEffect(() => {
    if (!isOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    // Focus close button initially
    const timer = setTimeout(() => {
      closeBtnRef.current?.focus();
    }, 50);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
        return;
      }

      if (e.key === "Tab" && dialogRef.current) {
        const focusable = dialogRef.current.querySelectorAll<HTMLElement>(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        );
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];

        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      clearTimeout(timer);
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!crop || typeof document === "undefined") return null;

  const isRoadmap = crop.status === "roadmap";

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="crop-dialog-title"
          data-lenis-prevent
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 select-none"
        >
          {/* Backdrop Blur Overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#050805]/80 backdrop-blur-xl"
          />

            {/* Modal Container */}
          <motion.div
            ref={dialogRef}
            initial={{ opacity: 0, scale: 0.94, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 16 }}
            transition={{ type: "spring", stiffness: 420, damping: 32 }}
            className="relative z-10 w-full max-w-2xl max-h-[85vh] flex flex-col rounded-[24px] bg-[#0B1B14] border border-[rgba(182,242,91,0.2)] shadow-[0_32px_90px_rgba(2,8,5,0.85)] overflow-hidden"
          >
            {/* Photographic Botanical Banner Header */}
            <div className="relative h-40 sm:h-48 w-full shrink-0 overflow-hidden bg-[#07120D]">
              <Image
                src={getCropPhoto(crop.name)}
                alt={`${crop.name} specimen photograph`}
                fill
                sizes="(max-width: 768px) 100vw, 672px"
                className={`object-cover ${isRoadmap ? "grayscale-[35%] opacity-80" : ""}`}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0B1B14] via-[#0B1B14]/45 to-transparent" />

              {/* Close Button */}
              <button
                ref={closeBtnRef}
                type="button"
                onClick={onClose}
                aria-label="Close dialog"
                className="absolute top-4 right-4 p-2 rounded-full bg-[#07120D]/75 border border-white/15 hover:border-[#B6F25B]/50 text-[#F4F1E8] transition-colors cursor-pointer focus-ring backdrop-blur-md"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="absolute bottom-4 left-6 right-6 space-y-1.5">
                <div className="flex items-center gap-2">
                  <Badge variant={isRoadmap ? "amber" : "lime"} dot>
                    {isRoadmap ? "Coming Soon · Vision" : "Vision Active"}
                  </Badge>
                  <span className="text-[11px] font-mono text-[#F4F1E8]/85 uppercase tracking-wider">
                    {crop.category}
                  </span>
                </div>
                <h3
                  id="crop-dialog-title"
                  className="text-3xl sm:text-4xl font-normal text-[#F4F1E8] font-display leading-none"
                >
                  {crop.name}
                </h3>
              </div>
            </div>

            {/* Sub-header telemetry bar */}
            <div className="px-6 sm:px-8 py-3 border-b border-white/[0.08] bg-[#07120D]/40 flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-mono text-[#B1C2B6]">
                {isRoadmap
                  ? "Disease vision coming soon · Active in FAO yield forecast"
                  : `${crop.classesCount} Disease Detection ${crop.classesCount === 1 ? "Class" : "Classes"} · ${crop.shareRatio} of Vision Taxonomy`}
              </p>
              <span className="text-[11px] font-mono text-[#8EA496]">
                {crop.faoItem ? "FAO Yield: Active" : "FAO Yield: Not included"}
              </span>
            </div>

            {/* Modal Scrollable Body */}
            <div
              data-lenis-prevent
              className="p-6 sm:p-8 flex-1 min-h-0 overflow-y-auto overscroll-contain space-y-6"
            >
              {!isRoadmap ? (
                <>
                  <div className="flex items-center justify-between text-xs font-mono text-[#A7B5A0] pb-2 border-b border-white/[0.06]">
                    <span>CLASSIFICATION TAXONOMY ({crop.diseaseList.length} SUB-SPECIES)</span>
                    <span className="text-[#B6F25B]">{crop.sharePercent.toFixed(1)}% Share</span>
                  </div>

                  {/* Disease Classes Breakdown */}
                  <div className="space-y-2.5">
                    {crop.diseaseList.map((disease, idx) => {
                      const isHealthy = disease.type === "Healthy";
                      const isBacterial = disease.type === "Bacterial";
                      const isViral = disease.type === "Viral";
                      const isPest = disease.type === "Pest";

                      const typeColor = isHealthy
                        ? "text-[#34D399] border-[#34D399]/30 bg-[#34D399]/10"
                        : isBacterial
                        ? "text-[#E9AE3D] border-[#E9AE3D]/30 bg-[#E9AE3D]/10"
                        : isViral
                        ? "text-[#E86C61] border-[#E86C61]/30 bg-[#E86C61]/10"
                        : isPest
                        ? "text-[#B6F25B] border-[#B6F25B]/30 bg-[#B6F25B]/10"
                        : "text-[#E86C61] border-[#E86C61]/30 bg-[#E86C61]/10";

                      return (
                        <div
                          key={idx}
                          className="p-3.5 rounded-xl bg-white/[0.02] border border-white/[0.06] hover:border-white/[0.15] flex flex-col sm:flex-row sm:items-center justify-between gap-2 transition-colors"
                        >
                          <div className="space-y-0.5">
                            <div className="text-sm font-semibold text-[#F4F1E8] font-sans">
                              {disease.name}
                            </div>
                            <div className="text-[11px] font-mono text-[#B1C2B6] italic">
                              {disease.scientific}
                            </div>
                          </div>

                          <span
                            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-mono uppercase tracking-wider border font-medium self-start sm:self-auto ${typeColor}`}
                          >
                            {disease.type}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </>
              ) : (
                /* Roadmap Expansion Details */
                <div className="space-y-4 py-4">
                  <div className="p-4 rounded-xl bg-[#F5B83D]/10 border border-[#F5B83D]/25 flex items-start gap-3">
                    <AlertCircle className="w-5 h-5 text-[#F5B83D] flex-shrink-0 mt-0.5" />
                    <div className="space-y-1 text-xs">
                      <div className="font-semibold text-[#F2F7EE]">
                        Foliar Vision Training Pipeline in Expansion
                      </div>
                      <p className="text-[#A7B5A0] leading-relaxed font-body">
                        Foliar disease detection weights for {crop.name} are not yet part of the active 20-crop vision model. Historical harvest forecasting across 98 countries is already active in the Forecast workspace.
                      </p>
                    </div>
                  </div>

                  <div className="p-4 rounded-xl bg-white/[0.02] border border-white/[0.06] space-y-2">
                    <div className="text-xs font-mono uppercase tracking-wider text-[#B6F25B]">
                      Active Yield Model Features
                    </div>
                    <ul className="text-xs font-mono text-[#A7B5A0] space-y-1.5 list-disc list-inside">
                      <li>FAO Commodity Item: {crop.faoItem || crop.name}</li>
                      <li>Standard Rainfall Sensitivity Parameterized</li>
                      <li>Pesticide Dose vs. Ha Yield Response Matrix</li>
                      <li>Mean Regional Temperature Tolerance Bounds</li>
                    </ul>
                  </div>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="p-6 border-t border-[#F4F1E8]/10 bg-[#07120D]/60 flex items-center justify-between">
              <span className="text-xs font-mono text-[#8EA496]">Press Esc to close</span>
              <Button
                variant="primary"
                size="sm"
                onClick={() => {
                  onClose();
                  if (onDiagnoseCrop && !isRoadmap) {
                    onDiagnoseCrop(crop.name);
                  }
                }}
              >
                <span>{isRoadmap ? "Done" : `Diagnose ${crop.name}`}</span>
              </Button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body
  );
};
