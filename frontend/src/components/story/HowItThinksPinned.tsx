"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { MaskLine } from "@/components/motion/MaskLine";
import { Scan, Layers, Eye, CheckCircle2, ChevronRight, ChevronLeft, Cpu } from "lucide-react";

const STAGES = [
  {
    id: "input",
    step: "01",
    label: "Tensor Input",
    title: "224×224 RGB Normalization",
    subtitle: "Aperture & Chromatic Balancing",
    description:
      "The raw foliar photograph is centered, rescaled to 224×224 pixels, and channel-normalized across RGB distributions to eliminate camera sensor and field lighting variance.",
    icon: Scan,
    badge: "224×224×3 Tensor",
    specs: [
      { label: "Batch Shape", value: "[1, 224, 224, 3]" },
      { label: "Color Space", value: "RGB Normal [-1, 1]" },
      { label: "Execution Latency", value: "< 2.4 ms" },
      { label: "Preprocessing", value: "Bilinear Resampling" },
    ],
  },
  {
    id: "features",
    step: "02",
    label: "Feature Extraction",
    title: "EfficientNet-B0 Deep Features",
    subtitle: "Compound-Scaled MBConv Blocks",
    description:
      "Inverted bottleneck convolutional blocks with squeeze-and-excitation optimization extract multi-receptive spatial representations, discriminating chlorotic halos from fungal necrosis.",
    icon: Layers,
    badge: "5.3M Parameters",
    specs: [
      { label: "Backbone Architecture", value: "EfficientNet-B0" },
      { label: "Receptive Field", value: "Compound Scaled" },
      { label: "Feature Depth", value: "16 MBConv Stages" },
      { label: "Internal Activation", value: "Swish / SiLU" },
    ],
  },
  {
    id: "gradcam",
    step: "03",
    label: "Visual Explainability",
    title: "Grad-CAM Saliency Attribution",
    subtitle: "Spatial Gradient Backpropagation",
    description:
      "Gradients of the top predicted class score are backpropagated into penultimate feature maps in top_conv (7×7×320), projecting an attention heatmap directly over lesion centers.",
    icon: Eye,
    badge: "top_conv (7×7×320)",
    specs: [
      { label: "Target Penultimate Layer", value: "top_conv" },
      { label: "Rectification Function", value: "ReLU Rectified" },
      { label: "Heatmap Resolution", value: "7×7 -> 224×224" },
      { label: "Attribution Type", value: "Gradient Saliency" },
    ],
  },
  {
    id: "prediction",
    step: "04",
    label: "Classification Output",
    title: "Top-3 Softmax Distribution",
    subtitle: "Calibrated Agronomic Inference",
    description:
      "Softmax probabilities are calibrated across all 62 pathological conditions, generating top-3 predictions, confidence scores, and optional links to matching UN FAOSTAT yield crops.",
    icon: CheckCircle2,
    badge: "96.6% Holdout Accuracy",
    specs: [
      { label: "Condition Catalog", value: "62 Target Classes" },
      { label: "Verified Accuracy", value: "96.6% Top-1" },
      { label: "Total Inference Time", value: "~42 ms (CPU)" },
      { label: "Uncertainty Model", value: "Calibrated Softmax" },
    ],
  },
];

export const HowItThinksPinned: React.FC = () => {
  const [activeStageIndex, setActiveStageIndex] = useState(0);
  const currentStage = STAGES[activeStageIndex];

  return (
    <section className="relative w-full max-w-7xl mx-auto px-6 sm:px-8 py-24 md:py-36 border-t border-[rgba(190,255,100,0.08)] bg-transparent">
      {/* Section Header */}
      <div className="text-center max-w-3xl mx-auto space-y-4 mb-16">
        <div className="font-mono text-xs uppercase tracking-[0.2em] text-[#B6F25B] font-medium inline-flex items-center gap-2">
          <Cpu className="w-4 h-4 text-[#B6F25B]" />
          <span>Neural Execution Architecture</span>
          <span className="w-8 h-[1px] bg-[#B6F25B]/40 inline-block" />
        </div>
        <h2 className="text-4xl sm:text-5xl lg:text-6xl font-display font-light text-[#F4F1E8] leading-[1.04]">
          <MaskLine>How BioVision</MaskLine> <br />
          <MaskLine className="italic text-[#B6F25B]">Thinks Under the Hood.</MaskLine>
        </h2>
        <p className="text-sm sm:text-base text-[#B1C2B6] font-sans max-w-xl mx-auto leading-relaxed">
          Inspect how convolutional tensors flow from raw camera input to spatial feature backbones, Grad-CAM attention attribution, and calibrated pathology inference.
        </p>
      </div>

      {/* 4-Stage Horizontal Interactive Step Selector with Specular Glass */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-10">
        {STAGES.map((stage, idx) => {
          const Icon = stage.icon;
          const isActive = activeStageIndex === idx;

          return (
            <button
              key={stage.id}
              onClick={() => setActiveStageIndex(idx)}
              className={`p-5 rounded-2xl border text-left transition-all cursor-pointer relative focus:outline-none overflow-hidden ${
                isActive
                  ? "bg-[#10241B] border-[#B6F25B]/50 shadow-[0_14px_30px_-14px_rgba(2,8,5,0.75),inset_0_1px_0_rgba(244,241,232,0.14)] -translate-y-0.5"
                  : "bg-[#0B1B14]/85 border-[#F4F1E8]/10 hover:border-[#F4F1E8]/20 hover:bg-[#0E2119]"
              }`}
            >
              <div className="flex items-center justify-between mb-2.5">
                <span className="font-mono text-xs text-[#B6F25B] font-semibold">
                  Stage {stage.step}
                </span>
                <Icon
                  className={`w-4 h-4 ${
                    isActive ? "text-[#B6F25B]" : "text-[#8EA496]"
                  }`}
                />
              </div>
              <div className="font-display text-lg text-[#F4F1E8] leading-snug">
                {stage.label}
              </div>
              <div className="font-mono text-[11px] text-[#8EA496] truncate mt-1">
                {stage.badge}
              </div>

              {isActive && (
                <motion.div
                  layoutId="stageActiveIndicator"
                  className="absolute bottom-0 left-4 right-4 h-[2px] bg-[#B6F25B]"
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Expansive Architecture Dashboard with Bioluminescent Underglow */}
      <div className="relative">
        {/* Ambient Glowing Aura */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(182,242,91,0.08)_0%,rgba(16,185,129,0.04)_50%,transparent_75%)] blur-[120px] pointer-events-none -z-10 animate-biolum"
        />

        <div className="p-8 sm:p-12 rounded-3xl bg-[#0B1B14] border border-[rgba(182,242,91,0.18)] shadow-[0_28px_70px_-20px_rgba(2,8,5,0.85),inset_0_1px_0_rgba(244,241,232,0.1)] space-y-8 relative overflow-hidden">
          {/* Top Shimmer Beam Line */}
          <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-[#B6F25B]/60 to-transparent" />

          <AnimatePresence mode="wait">
            <motion.div
              key={currentStage.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.3 }}
              className="space-y-8"
            >
              {/* Header Row */}
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-white/10">
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2">
                    <span className="px-3 py-1 rounded-full bg-[#B6F25B]/10 border border-[#B6F25B]/30 font-mono text-xs text-[#B6F25B] font-semibold">
                      Pipeline Stage {currentStage.step} of 04
                    </span>
                    <span className="font-mono text-xs text-[#B1C2B6]">
                      &bull; {currentStage.subtitle}
                    </span>
                  </div>
                  <h3 className="text-3xl sm:text-4xl font-display font-light text-[#F4F1E8]">
                    {currentStage.title}
                  </h3>
                </div>

                {/* Stage Stepper Controls */}
                <div className="flex items-center gap-2 self-start md:self-auto shrink-0">
                  <button
                    type="button"
                    disabled={activeStageIndex === 0}
                    onClick={() => setActiveStageIndex((i) => Math.max(0, i - 1))}
                    className="p-2.5 rounded-full bg-[#07120D] border border-[#F4F1E8]/15 hover:border-[#B6F25B]/50 disabled:opacity-30 disabled:cursor-not-allowed text-[#F4F1E8] transition-colors cursor-pointer shrink-0 focus-ring"
                    aria-label="Previous pipeline stage"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    disabled={activeStageIndex === STAGES.length - 1}
                    onClick={() => setActiveStageIndex((i) => Math.min(STAGES.length - 1, i + 1))}
                    className="px-4 py-2.5 rounded-full bg-[#B6F25B] hover:bg-[#c5f678] disabled:opacity-30 disabled:cursor-not-allowed text-xs font-mono font-semibold text-[#07120D] transition-colors inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 focus-ring"
                  >
                    <span>Next Stage</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Stage Description */}
              <p className="text-base sm:text-lg text-[#B1C2B6] font-sans leading-relaxed max-w-4xl">
                {currentStage.description}
              </p>

              {/* 4 Engineering Specifications */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-2">
                {currentStage.specs.map((spec) => (
                  <div
                    key={spec.label}
                    className="p-4 sm:p-5 rounded-2xl bg-[#07120D]/80 border border-[#F4F1E8]/10 space-y-1.5"
                  >
                    <span className="font-mono text-[10px] text-[#8EA496] uppercase tracking-wider block">
                      {spec.label}
                    </span>
                    <span className="font-mono text-xs sm:text-sm font-semibold text-[#F4F1E8] block leading-snug">
                      {spec.value}
                    </span>
                  </div>
                ))}
              </div>

              {/* Linear Pipeline Progress Indicator */}
              <div className="pt-4 border-t border-[#F4F1E8]/10 flex items-center justify-between text-xs font-mono text-[#8EA496]">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-[#B6F25B]" />
                  <span>Pipeline Stage Indicator</span>
                </div>
                <div className="flex items-center gap-1 text-[11px]">
                  {STAGES.map((s, idx) => (
                    <span
                      key={s.id}
                      className={`px-2 py-0.5 rounded ${
                        idx === activeStageIndex
                          ? "bg-[#B6F25B] text-[#07120D] font-bold"
                          : "text-[#F4F1E8]/40"
                      }`}
                    >
                      {s.step}
                    </span>
                  ))}
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
};
