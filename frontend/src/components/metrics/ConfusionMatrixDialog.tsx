"use client";

import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import { X, ZoomIn, ZoomOut, RotateCcw, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/Button";

interface ConfusionMatrixDialogProps {
  isOpen: boolean;
  onClose: () => void;
  classes: string[];
}

export const ConfusionMatrixDialog: React.FC<ConfusionMatrixDialogProps> = ({
  isOpen,
  onClose,
  classes,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const [scale, setScale] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState(false);
  const startPanRef = useRef({ x: 0, y: 0 });
  const [imageError, setImageError] = useState(false);

  const numClasses = classes.length || 62;

  const resetView = () => {
    setScale(1);
    setOffset({ x: 0, y: 0 });
  };

  useEffect(() => {
    if (!isOpen) return;
    const focusTimer = setTimeout(() => closeBtnRef.current?.focus(), 40);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      clearTimeout(focusTimer);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    setIsPanning(true);
    e.currentTarget.setPointerCapture(e.pointerId);
    startPanRef.current = { x: e.clientX - offset.x, y: e.clientY - offset.y };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isPanning) return;
    setOffset({
      x: e.clientX - startPanRef.current.x,
      y: e.clientY - startPanRef.current.y,
    });
  };

  const handlePointerUp = () => {
    setIsPanning(false);
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    e.preventDefault();
    const factor = e.deltaY < 0 ? 1.15 : 0.87;
    setScale((prev) => Math.max(0.75, Math.min(4.5, prev * factor)));
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="confusion-matrix-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.2 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#050E0A]/85 backdrop-blur-md"
          />

          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 w-full max-w-5xl h-[86vh] flex flex-col rounded-[24px] bg-[#0B1B14] border border-[#F4F1E8]/15 shadow-[0_32px_90px_rgba(2,8,5,0.9)] overflow-hidden"
          >
            {/* Header */}
            <div className="flex flex-wrap items-center justify-between gap-4 p-5 sm:p-6 border-b border-[#F4F1E8]/10">
              <div className="space-y-1">
                <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.12em] text-[#B6F25B]">
                  <ShieldCheck className="w-4 h-4" />
                  <span>Exported {numClasses}&times;{numClasses} Evaluation Plot</span>
                </div>
                <h3
                  id="confusion-matrix-title"
                  className="text-2xl font-light text-[#F4F1E8] font-display"
                >
                  Full Multiclass Confusion Matrix
                </h3>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setScale((s) => Math.min(4.5, s * 1.25))}
                  className="p-2 rounded-lg bg-[#07120D] border border-[#F4F1E8]/12 hover:border-[#B6F25B]/45 text-[#B1C2B6] hover:text-[#F4F1E8] transition-colors cursor-pointer focus-ring"
                  aria-label="Zoom in confusion matrix"
                >
                  <ZoomIn className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setScale((s) => Math.max(0.75, s * 0.8))}
                  className="p-2 rounded-lg bg-[#07120D] border border-[#F4F1E8]/12 hover:border-[#B6F25B]/45 text-[#B1C2B6] hover:text-[#F4F1E8] transition-colors cursor-pointer focus-ring"
                  aria-label="Zoom out confusion matrix"
                >
                  <ZoomOut className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={resetView}
                  className="p-2 rounded-lg bg-[#07120D] border border-[#F4F1E8]/12 hover:border-[#B6F25B]/45 text-[#B1C2B6] hover:text-[#F4F1E8] transition-colors cursor-pointer focus-ring"
                  aria-label="Reset zoom and pan"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
                <button
                  ref={closeBtnRef}
                  type="button"
                  onClick={onClose}
                  className="p-2 rounded-full border border-[#F4F1E8]/15 hover:border-[#B6F25B]/50 text-[#B1C2B6] hover:text-[#F4F1E8] transition-colors ml-1 cursor-pointer focus-ring"
                  aria-label="Close confusion matrix dialog"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Real Exported Confusion Matrix Image Viewport */}
            <div
              onWheel={handleWheel}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              className="relative flex-1 bg-[#FAF7F0] overflow-hidden cursor-grab active:cursor-grabbing flex items-center justify-center touch-none select-none"
            >
              {imageError ? (
                <p className="font-mono text-xs text-[#425B4F] px-6 text-center">
                  The exported confusion matrix plot (`/reports/confusion_matrix.png`) could
                  not be loaded.
                </p>
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src="/reports/confusion_matrix.png"
                  alt={`Actual exported ${numClasses} by ${numClasses} holdout confusion matrix plot from model evaluation`}
                  draggable={false}
                  onError={() => setImageError(true)}
                  style={{
                    transform: `translate(${offset.x}px, ${offset.y}px) scale(${scale})`,
                    transformOrigin: "center center",
                  }}
                  className="max-w-full max-h-full object-contain pointer-events-none transition-transform duration-75"
                />
              )}

              <div className="absolute bottom-4 left-4 px-3.5 py-2 rounded-xl bg-[#07120D]/88 border border-[#F4F1E8]/14 text-[11px] font-mono text-[#D8E2DB] pointer-events-none">
                Source: <span className="text-[#B6F25B]">reports/confusion_matrix.png</span>{" "}
                &middot; Drag to pan &middot; Scroll to zoom ({scale.toFixed(1)}x)
              </div>
            </div>

            {/* Footer */}
            <div className="p-4 sm:px-6 border-t border-[#F4F1E8]/10 flex items-center justify-between text-xs font-mono text-[#8EA496]">
              <span>{numClasses} Classes &middot; Press Esc to close</span>
              <Button variant="outline" size="sm" onClick={onClose}>
                Close
              </Button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
