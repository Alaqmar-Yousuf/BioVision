"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import Image from "next/image";
import { motion, useReducedMotion } from "motion/react";
import {
  UploadCloud,
  Camera,
  AlertTriangle,
  RefreshCw,
  ArrowRight,
  Copy,
  Check,
  FileCheck,
  AlertCircle,
  Eye,
  GripVertical,
  Info,
  Sparkles,
} from "lucide-react";
import { API_BASE_URL } from "@/config/api";
import { WorkbenchHeader } from "@/components/workbench/WorkbenchHeader";
import { BioVisionMark } from "@/components/brand/BioVisionMark";
import { CircularConfidenceGauge } from "@/components/ui/CircularConfidenceGauge";
import type { DiagnosisResponse } from "@/types";

interface DiagnosisTabProps {
  onDiagnosisComplete?: (diagnosis: DiagnosisResponse, previewUrl?: string | null) => void;
  onGoToForecaster?: () => void;
}

const SCANNING_STEPS = [
  "Normalizing specimen matrix (224×224 RGB)...",
  "Running EfficientNet-B0 feature extraction...",
  "Computing penultimate layer gradients (top_conv)...",
  "Generating Grad-CAM saliency overlay...",
];

const SAMPLE_SPECIMENS = [
  {
    id: "apple-black-rot",
    label: "Apple Black Rot",
    crop: "Apple",
    src: "/samples/apple-black-rot.webp",
    filename: "apple-black-rot.webp",
  },
  {
    id: "corn-common-rust",
    label: "Corn Common Rust",
    crop: "Corn",
    src: "/samples/corn-common-rust.webp",
    filename: "corn-common-rust.webp",
  },
  {
    id: "tomato-early-blight",
    label: "Tomato Early Blight",
    crop: "Tomato",
    src: "/samples/tomato-early-blight.webp",
    filename: "tomato-early-blight.webp",
  },
] as const;

export const DiagnosisTab: React.FC<DiagnosisTabProps> = ({
  onDiagnosisComplete,
  onGoToForecaster,
}) => {
  const prefersReducedMotion = useReducedMotion();

  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [statusTextIndex, setStatusTextIndex] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<DiagnosisResponse | null>(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const [copied, setCopied] = useState(false);
  const [reportAdded, setReportAdded] = useState(false);

  // Grad-CAM Slider & Blend state
  const [sliderPos, setSliderPos] = useState(50);
  const [viewMode, setViewMode] = useState<"slider" | "blend">("slider");
  const [blendOpacity, setBlendOpacity] = useState(0.65);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const sliderContainerRef = useRef<HTMLDivElement>(null);
  const isDraggingSlider = useRef(false);

  // Rotating scanning status text
  useEffect(() => {
    if (!loading) return;
    const interval = setInterval(() => {
      setStatusTextIndex((prev) => (prev + 1) % SCANNING_STEPS.length);
    }, 650);
    return () => clearInterval(interval);
  }, [loading]);

  const validateAndSetFile = (selectedFile: File) => {
    if (!selectedFile.type.startsWith("image/")) {
      setError("Please select a valid image file (JPG, PNG, or WEBP).");
      return;
    }
    if (selectedFile.size > 10 * 1024 * 1024) {
      setError("File exceeds the maximum allowed size of 10 MB.");
      return;
    }
    setError(null);
    setFile(selectedFile);
    setPreview(URL.createObjectURL(selectedFile));
    setResult(null);
    setReportAdded(false);
  };

  const handleDiagnose = useCallback(
    async (fileToDiagnose?: File) => {
      const activeFile = fileToDiagnose || file;
      if (!activeFile) return;

      setLoading(true);
      setError(null);
      setStatusTextIndex(0);
      const formData = new FormData();
      formData.append("file", activeFile);

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 15000);

      try {
        const res = await fetch(`${API_BASE_URL}/api/diagnose`, {
          method: "POST",
          body: formData,
          signal: controller.signal,
        });
        clearTimeout(timeoutId);

        if (!res.ok) {
          throw new Error(`Inference engine returned status ${res.status}`);
        }
        const data: DiagnosisResponse = await res.json();
        setResult(data);
        if (onDiagnosisComplete) {
          onDiagnosisComplete(data, preview);
          setReportAdded(true);
        }
      } catch (err: unknown) {
        if (err instanceof Error && err.name === "AbortError") {
          setError(
            "Request timed out after 15 seconds. The model backend may be waking up. Please retry."
          );
        } else if (err instanceof Error) {
          setError(err.message || "Failed to reach the inference service.");
        } else {
          setError("Unable to communicate with the BioVision inference backend.");
        }
      } finally {
        setLoading(false);
      }
    },
    [file, preview, onDiagnosisComplete]
  );

  const handleSampleSelect = async (sample: (typeof SAMPLE_SPECIMENS)[number]) => {
    if (loading) return;
    try {
      const res = await fetch(sample.src);
      if (!res.ok) throw new Error("Unable to load sample specimen.");
      const blob = await res.blob();
      const sampleFile = new File([blob], sample.filename, {
        type: blob.type || "image/webp",
      });
      validateAndSetFile(sampleFile);
      await handleDiagnose(sampleFile);
    } catch {
      setError("Failed to load sample specimen image.");
    }
  };

  const handleReset = () => {
    setFile(null);
    setPreview(null);
    setResult(null);
    setError(null);
    setReportAdded(false);
    if (fileInputRef.current) fileInputRef.current.value = "";
    if (cameraInputRef.current) cameraInputRef.current.value = "";
  };

  const handleCopySummary = () => {
    if (!result) return;
    const top = result.top_prediction;
    const text = `BIOVISION DIAGNOSTIC SUMMARY\nCrop: ${top.crop}\nCondition: ${top.disease}\nClassification: ${top.class_name}\nConfidence: ${(top.probability * 100).toFixed(1)}%\nStatus: ${top.is_healthy ? "Healthy" : "Pathology Detected"}${
      result.matched_fao_crop ? `\nMatched FAO Yield Crop: ${result.matched_fao_crop}` : ""
    }`;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const updateSliderFromClientX = (clientX: number) => {
    if (!sliderContainerRef.current) return;
    const rect = sliderContainerRef.current.getBoundingClientRect();
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setSliderPos(Math.max(0, Math.min(100, pct)));
  };

  const isLowConfidence = Boolean(result && result.top_prediction.probability < 0.6);

  return (
    <div className="flex flex-col flex-1">
      {/* Deep Forest Editorial Header Band */}
      <WorkbenchHeader
        eyebrow="Stage 01 · Foliar Pathology"
        title="Plant Disease"
        titleAccent="Diagnosis."
        description="Upload a clear leaf specimen for EfficientNet-B0 classification across 62 botanical disease classes with Grad-CAM saliency attribution."
      />

      {/* Natural Cream & Dark Optical Laboratory Workspace */}
      <div className="flex-1 w-full bg-[#F4F0E6] bg-cream-grain text-[#0C1F17] py-8 sm:py-12 px-6 sm:px-10 lg:px-14">
        <div className="max-w-[1380px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-8 items-start">
          {/* LEFT (5 Cols): Specimen Intake & Archival Filmstrip */}
          <div className="lg:col-span-5 space-y-5">
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragOver(true);
              }}
              onDragLeave={() => setIsDragOver(false)}
              onDrop={(e) => {
                e.preventDefault();
                setIsDragOver(false);
                if (e.dataTransfer.files?.[0]) {
                  validateAndSetFile(e.dataTransfer.files[0]);
                }
              }}
              className={`relative rounded-xl border transition-colors p-5 sm:p-6 flex flex-col items-center justify-center text-center min-h-[340px] select-none ${
                isDragOver
                  ? "border-[#2D5E0D] bg-[#E8F2DA]"
                  : "border-[#0C1F17]/15 bg-[#FCFBF7]"
              }`}
            >
              {/* Subtle botanical viewfinder corners */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-3.5 left-3.5 w-3 h-3 border-t border-l border-[#2D5E0D]/45"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-3.5 right-3.5 w-3 h-3 border-t border-r border-[#2D5E0D]/45"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute bottom-3.5 left-3.5 w-3 h-3 border-b border-l border-[#2D5E0D]/45"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute bottom-3.5 right-3.5 w-3 h-3 border-b border-r border-[#2D5E0D]/45"
              />

              {preview ? (
                <div className="w-full space-y-3.5">
                  <div className="relative w-full aspect-[4/3] rounded-lg overflow-hidden border border-[#0C1F17]/15 bg-[#050D09]">
                    <Image
                      src={preview}
                      alt="Uploaded leaf specimen preview"
                      fill
                      unoptimized
                      className="object-cover"
                    />

                    {/* Subtle optical analysis sweep while processing */}
                    {loading && !prefersReducedMotion && (
                      <div className="absolute inset-0 pointer-events-none bg-[#050D09]/30">
                        <motion.div
                          animate={{ top: ["0%", "96%", "0%"] }}
                          transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                          className="absolute inset-x-0 h-[2px] bg-[#B6F25B] shadow-[0_0_12px_rgba(182,242,91,0.75)]"
                        />
                      </div>
                    )}
                  </div>

                  {file && (
                    <div className="grid grid-cols-3 gap-2 pt-2 border-t border-[#0C1F17]/10 text-left font-mono text-[10px]">
                      <div className="min-w-0">
                        <span className="text-[#5B7266] uppercase block">Specimen</span>
                        <span className="truncate block text-[#0C1F17] font-semibold">
                          {file.name}
                        </span>
                      </div>
                      <div>
                        <span className="text-[#5B7266] uppercase block">Payload</span>
                        <span className="text-[#0C1F17] font-semibold tabular-nums">
                          {(file.size / 1024).toFixed(0)} KB
                        </span>
                      </div>
                      <div>
                        <span className="text-[#5B7266] uppercase block">Input</span>
                        <span className="text-[#2D5E0D] font-semibold">224&times;224 RGB</span>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="space-y-3.5 py-7 px-3 max-w-xs">
                  <div className="w-12 h-12 rounded-xl bg-[#050D09] border border-[#0C1F17]/10 flex items-center justify-center text-[#B6F25B] mx-auto">
                    <UploadCloud className="w-5 h-5" />
                  </div>
                  <div className="space-y-1.5">
                    <h2 className="font-display text-2xl font-light text-[#0C1F17]">
                      Load Leaf Specimen
                    </h2>
                    <p className="font-sans text-xs text-[#4B6356] leading-relaxed">
                      Drag and drop a close-up foliar photograph here, browse from your
                      device, or select an archival sample below.
                    </p>
                  </div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#5B7266]">
                    JPG &middot; PNG &middot; WEBP &middot; Max 10 MB
                  </p>
                </div>
              )}

              {/* Hidden Native Inputs */}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={(e) => {
                  if (e.target.files?.[0]) validateAndSetFile(e.target.files[0]);
                }}
                className="hidden"
              />
              <input
                ref={cameraInputRef}
                type="file"
                accept="image/*"
                capture="environment"
                onChange={(e) => {
                  if (e.target.files?.[0]) validateAndSetFile(e.target.files[0]);
                }}
                className="hidden"
              />

              {/* Upload Controls */}
              <div className="flex flex-wrap items-center justify-center gap-2.5 mt-4 pt-4 border-t border-[#0C1F17]/10 w-full">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2.5 rounded-sm border border-[#0C1F17]/18 bg-[#F4F0E6] hover:border-[#2D5E0D] text-xs font-mono text-[#0C1F17] transition-colors cursor-pointer focus-ring"
                >
                  <UploadCloud className="w-3.5 h-3.5 text-[#2D5E0D]" />
                  <span>{preview ? "Replace File" : "Browse Files"}</span>
                </button>

                <button
                  type="button"
                  onClick={() => cameraInputRef.current?.click()}
                  className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2.5 rounded-sm border border-[#0C1F17]/18 bg-[#F4F0E6] hover:border-[#2D5E0D] text-xs font-mono text-[#0C1F17] transition-colors cursor-pointer focus-ring"
                >
                  <Camera className="w-3.5 h-3.5 text-[#2D5E0D]" />
                  <span>Use Camera</span>
                </button>

                {preview && (
                  <button
                    type="button"
                    onClick={handleReset}
                    className="inline-flex items-center justify-center min-h-[44px] px-4 py-2.5 rounded-sm text-xs font-mono text-[#526B5D] hover:text-[#0C1F17] hover:bg-[#0C1F17]/5 transition-colors cursor-pointer focus-ring"
                  >
                    Clear
                  </button>
                )}
              </div>
            </div>

            {/* Archival Filmstrip: Try Sample Specimen */}
            <div className="p-4 rounded-xl bg-[#050D09] text-[#FCFBF7] border border-[#0C1F17] space-y-3">
              <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#FCFBF7]/10">
                <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#B6F25B] font-semibold">
                  Try Sample Specimen
                </span>
                <span className="font-mono text-[10px] text-[#8EA496]">
                  Holdout Test Plates
                </span>
              </div>
              <div className="grid grid-cols-3 gap-2.5">
                {SAMPLE_SPECIMENS.map((sample, idx) => (
                  <button
                    key={sample.id}
                    type="button"
                    disabled={loading}
                    onClick={() => handleSampleSelect(sample)}
                    className="group flex flex-col items-start gap-2 p-2 rounded-lg border border-[#FCFBF7]/12 bg-[#0B1B14] hover:border-[#B6F25B]/60 disabled:opacity-50 text-left transition-colors cursor-pointer focus-ring"
                  >
                    <div className="relative w-full aspect-[4/3] rounded overflow-hidden bg-[#050D09]">
                      <Image
                        src={sample.src}
                        alt={sample.label}
                        fill
                        unoptimized
                        sizes="(max-width: 640px) 30vw, 140px"
                        className="object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      <span className="absolute top-1 left-1 px-1.5 py-0.5 bg-[#050D09]/80 font-mono text-[9px] text-[#B6F25B]">
                        0{idx + 1}
                      </span>
                    </div>
                    <div className="min-w-0 w-full space-y-0.5">
                      <span className="block font-mono text-[10px] font-semibold text-[#FCFBF7] leading-tight">
                        {sample.label}
                      </span>
                      <span className="block font-mono text-[9px] text-[#8EA496] uppercase tracking-wider">
                        {sample.crop}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Error Banner */}
            {error && (
              <div
                role="alert"
                className="p-4 rounded-2xl bg-[#FDF0EE] border border-[#C64B3E]/35 flex items-start justify-between gap-3 text-xs text-[#8D2B22]"
              >
                <div className="flex items-start gap-2.5">
                  <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5 text-[#C64B3E]" />
                  <div>
                    <div className="font-semibold text-[#6F1E16]">Analysis Interrupted</div>
                    <p className="text-[11px] leading-relaxed mt-0.5">{error}</p>
                  </div>
                </div>
                {file && (
                  <button
                    type="button"
                    onClick={() => handleDiagnose()}
                    className="px-3 py-1 rounded-full bg-[#C64B3E] text-white font-mono text-[10px] uppercase tracking-wider shrink-0 cursor-pointer"
                  >
                    Retry
                  </button>
                )}
              </div>
            )}

            {/* Primary Execute Action */}
            {preview && !result && (
              <button
                type="button"
                disabled={loading}
                onClick={() => handleDiagnose()}
                className="w-full min-h-[44px] py-3.5 px-6 rounded-sm bg-[#050D09] hover:bg-[#193B2C] disabled:opacity-60 text-[#FCFBF7] font-mono text-xs uppercase tracking-[0.12em] font-semibold inline-flex items-center justify-center gap-2.5 transition-colors cursor-pointer focus-ring"
              >
                {loading ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin text-[#B6F25B]" />
                    <span className="truncate font-mono text-xs">{SCANNING_STEPS[statusTextIndex]}</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 text-[#B6F25B]" />
                    <span>Analyze Leaf Specimen</span>
                  </>
                )}
              </button>
            )}

            {/* Capture Guidance */}
            <div className="p-5 rounded-xl bg-[#EAE4D6]/85 border border-[#0C1F17]/12 space-y-2.5">
              <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#2D5E0D] font-semibold block">
                Capture Guidelines
              </span>
              <ul className="space-y-1.5 text-xs text-[#355243] font-sans leading-relaxed list-disc list-inside">
                <li>Frame a single leaf blade in sharp focus with lesions clearly visible.</li>
                <li>Use diffused natural daylight; avoid harsh glare or heavy shadows.</li>
                <li>Keep the background simple so the model focuses on leaf tissue.</li>
              </ul>
            </div>
          </div>

          {/* RIGHT (7 Cols): Dark Optical Specimen Viewport & Diagnostic Dossier */}
          <div className="lg:col-span-7">
            {loading ? (
              <div
                className="rounded-xl bg-[#050D09] text-[#FCFBF7] border border-[#0C1F17] p-6 sm:p-8 space-y-6"
                role="status"
                aria-live="polite"
              >
                <div className="flex items-center gap-3 pb-4 border-b border-[#FCFBF7]/12">
                  <BioVisionMark size={28} variant="dark" className="animate-pulse" />
                  <div className="space-y-0.5">
                    <div className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#B6F25B] font-semibold">
                      Optical Inference Active
                    </div>
                    <p className="font-mono text-xs text-[#FCFBF7]">
                      {SCANNING_STEPS[statusTextIndex]}
                    </p>
                  </div>
                </div>
                <div className="h-56 w-full rounded-lg bg-[#0B1B14] border border-[#FCFBF7]/10 animate-pulse" />
                <div className="space-y-2.5 animate-pulse">
                  <div className="h-4 w-2/3 rounded bg-[#FCFBF7]/10" />
                  <div className="h-3.5 w-1/2 rounded bg-[#FCFBF7]/8" />
                </div>
              </div>
            ) : result ? (
              <motion.div
                initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
                className="rounded-xl bg-[#FCFBF7] text-[#0C1F17] border border-[#0C1F17]/14 p-6 sm:p-8 space-y-8"
              >
                {/* Low Confidence Warning */}
                {isLowConfidence && (
                  <div className="p-4 rounded-xl bg-[#FFF4DC] border border-[#D49724]/40 flex items-start gap-3 text-xs text-[#6B470D]">
                    <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5 text-[#B98220]" />
                    <div>
                      <div className="font-semibold">Low Confidence Prediction (&lt;60%)</div>
                      <p className="text-[11px] leading-relaxed mt-0.5 text-[#7B5618]">
                        The model detected ambiguous visual features. Retake with a single
                        leaf centered under even natural lighting for higher reliability.
                      </p>
                    </div>
                  </div>
                )}

                {/* Primary Prediction Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 pb-6 border-b border-[#0C1F17]/12">
                  <div className="space-y-2 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full font-mono text-[10px] font-semibold uppercase tracking-[0.12em] ${
                          result.top_prediction.is_healthy
                            ? "bg-[#E2F3D1] text-[#28540D]"
                            : "bg-[#FBE7D0] text-[#7D4308]"
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            result.top_prediction.is_healthy ? "bg-[#3F7B15]" : "bg-[#C77614]"
                          }`}
                        />
                        {result.top_prediction.is_healthy
                          ? "Healthy Foliage"
                          : "Pathology Detected"}
                      </span>
                      <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#4B6356]">
                        Crop: {result.top_prediction.crop}
                      </span>
                    </div>

                    <h2 className="font-display font-light text-3xl sm:text-4xl text-[#0C1F17] leading-[1.06]">
                      {result.top_prediction.disease}
                    </h2>

                    <p className="font-mono text-[11px] text-[#526B5D] break-words">
                      Class: {result.top_prediction.class_name}
                    </p>
                  </div>

                  <CircularConfidenceGauge
                    percentage={result.top_prediction.probability * 100}
                    size={96}
                    strokeWidth={6}
                    label="Confidence"
                    tone="light"
                  />
                </div>

                {/* Top-3 Softmax Probability Breakdown */}
                <div className="space-y-3.5">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#355243]">
                      Top-3 Model Predictions
                    </span>
                    <span className="font-mono text-[10px] text-[#5B7266]">
                      Softmax Probability
                    </span>
                  </div>

                  <div className="space-y-3">
                    {result.top_3.map((pred, i) => (
                      <div key={pred.raw_name} className="space-y-1.5">
                        <div className="flex items-center justify-between gap-3 text-xs">
                          <span
                            className={`truncate ${
                              i === 0 ? "font-semibold text-[#0C1F17]" : "text-[#415A4E]"
                            }`}
                          >
                            {pred.class_name}
                          </span>
                          <span
                            className={`font-mono font-semibold tabular-nums shrink-0 ${
                              i === 0 ? "text-[#2D5E0D]" : "text-[#526B5D]"
                            }`}
                          >
                            {(pred.probability * 100).toFixed(1)}%
                          </span>
                        </div>

                        <div className="w-full h-1.5 rounded-full bg-[#0C1F17]/10 overflow-hidden">
                          <motion.div
                            initial={prefersReducedMotion ? false : { width: 0 }}
                            animate={{ width: `${pred.probability * 100}%` }}
                            transition={{
                              duration: prefersReducedMotion ? 0 : 0.7,
                              delay: prefersReducedMotion ? 0 : i * 0.08,
                              ease: [0.22, 1, 0.36, 1],
                            }}
                            className={`h-full rounded-full ${
                              i === 0 ? "bg-[#3E7614]" : "bg-[#0C1F17]/28"
                            }`}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Grad-CAM Visualization (when returned by backend) */}
                {result.gradcam_image && preview && (
                  <div className="space-y-4 pt-6 border-t border-[#0C1F17]/12">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="space-y-0.5">
                        <h3 className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#2D5E0D] font-semibold">
                          Grad-CAM Saliency Map
                        </h3>
                        <p className="text-xs text-[#4B6356] font-sans">
                          Highlights image regions that most influenced the model&apos;s
                          prediction (penultimate <code className="font-mono">top_conv</code> layer).
                        </p>
                      </div>

                      <div className="inline-flex items-center gap-1 p-1 rounded-full bg-[#EAE4D6] border border-[#0C1F17]/10 text-[11px] font-mono shrink-0 self-start">
                        <button
                          type="button"
                          onClick={() => setViewMode("slider")}
                          className={`px-3 py-1 rounded-full cursor-pointer transition-colors ${
                            viewMode === "slider"
                              ? "bg-[#0C1F17] text-[#F4F0E6] font-semibold"
                              : "text-[#415A4E] hover:text-[#0C1F17]"
                          }`}
                        >
                          Compare
                        </button>
                        <button
                          type="button"
                          onClick={() => setViewMode("blend")}
                          className={`px-3 py-1 rounded-full cursor-pointer transition-colors ${
                            viewMode === "blend"
                              ? "bg-[#0C1F17] text-[#F4F0E6] font-semibold"
                              : "text-[#415A4E] hover:text-[#0C1F17]"
                          }`}
                        >
                          Overlay
                        </button>
                      </div>
                    </div>

                    {viewMode === "slider" ? (
                      <div className="flex flex-col items-center space-y-2.5">
                        <div
                          ref={sliderContainerRef}
                          role="slider"
                          tabIndex={0}
                          aria-label="Grad-CAM saliency comparison slider"
                          aria-valuenow={Math.round(sliderPos)}
                          aria-valuemin={0}
                          aria-valuemax={100}
                          onKeyDown={(e) => {
                            const step = e.shiftKey ? 10 : 5;
                            if (e.key === "ArrowLeft") {
                              e.preventDefault();
                              setSliderPos((p) => Math.max(0, p - step));
                            } else if (e.key === "ArrowRight") {
                              e.preventDefault();
                              setSliderPos((p) => Math.min(100, p + step));
                            } else if (e.key === "Home") {
                              e.preventDefault();
                              setSliderPos(0);
                            } else if (e.key === "End") {
                              e.preventDefault();
                              setSliderPos(100);
                            }
                          }}
                          onPointerDown={(e) => {
                            isDraggingSlider.current = true;
                            e.currentTarget.setPointerCapture(e.pointerId);
                            updateSliderFromClientX(e.clientX);
                          }}
                          onPointerMove={(e) => {
                            if (!isDraggingSlider.current) return;
                            updateSliderFromClientX(e.clientX);
                          }}
                          onPointerUp={() => {
                            isDraggingSlider.current = false;
                          }}
                          className="relative w-full max-w-[420px] aspect-square rounded-2xl overflow-hidden border border-[#0C1F17]/15 cursor-ew-resize bg-[#07120D] select-none touch-none focus-ring"
                        >
                          <Image
                            src={result.gradcam_image}
                            alt="Grad-CAM saliency heatmap highlighting influential regions"
                            fill
                            unoptimized
                            className="object-cover pointer-events-none"
                          />

                          <div
                            className="absolute inset-0 pointer-events-none"
                            style={{ clipPath: `inset(0 ${100 - sliderPos}% 0 0)` }}
                          >
                            <Image
                              src={preview}
                              alt="Original uploaded leaf specimen"
                              fill
                              unoptimized
                              className="object-cover pointer-events-none"
                            />
                          </div>

                          <span className="absolute top-3 left-3 px-2 py-0.5 rounded-full bg-[#07120D]/75 text-[#F4F1E8] font-mono text-[9px] uppercase tracking-wider pointer-events-none">
                            Original
                          </span>
                          <span className="absolute top-3 right-3 px-2 py-0.5 rounded-full bg-[#07120D]/75 text-[#B6F25B] font-mono text-[9px] uppercase tracking-wider pointer-events-none">
                            Grad-CAM
                          </span>

                          <div
                            className="absolute top-0 bottom-0 w-[2px] bg-[#F4F0E6] shadow-[0_0_8px_rgba(7,18,13,0.6)] pointer-events-none"
                            style={{ left: `${sliderPos}%` }}
                          >
                            <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-8 h-10 rounded-full bg-[#0C1F17] border border-[#F4F0E6] flex items-center justify-center shadow-md">
                              <GripVertical className="w-3.5 h-3.5 text-[#B6F25B]" />
                            </div>
                          </div>
                        </div>
                        <span className="font-mono text-[11px] text-[#526B5D] text-center">
                          Drag horizontally (or use arrow keys) to compare the original leaf
                          against model attention regions.
                        </span>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        <div className="relative w-full max-w-[420px] mx-auto aspect-square rounded-2xl overflow-hidden border border-[#0C1F17]/15 bg-[#07120D]">
                          <Image
                            src={preview}
                            alt="Original uploaded leaf specimen"
                            fill
                            unoptimized
                            className="object-cover pointer-events-none"
                          />
                          <div
                            className="absolute inset-0 pointer-events-none transition-opacity duration-150"
                            style={{ opacity: blendOpacity }}
                          >
                            <Image
                              src={result.gradcam_image}
                              alt="Grad-CAM saliency overlay"
                              fill
                              unoptimized
                              className="object-cover"
                            />
                          </div>
                        </div>

                        <div className="flex items-center gap-3 max-w-[420px] mx-auto text-xs font-mono text-[#415A4E]">
                          <span>Opacity</span>
                          <input
                            type="range"
                            min="0"
                            max="1"
                            step="0.05"
                            value={blendOpacity}
                            onChange={(e) => setBlendOpacity(parseFloat(e.target.value))}
                            className="flex-1 accent-[#2D5E0D]"
                            aria-label="Grad-CAM overlay opacity"
                          />
                          <span className="w-10 text-right tabular-nums">
                            {Math.round(blendOpacity * 100)}%
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Honest Model Output Note */}
                <div className="p-4 rounded-xl bg-[#EAE4D6]/80 border border-[#0C1F17]/10 flex items-start gap-3 text-xs text-[#355243]">
                  <Info className="w-4 h-4 shrink-0 mt-0.5 text-[#3B7012]" />
                  <div className="space-y-1 leading-relaxed">
                    <p>
                      <strong className="text-[#0C1F17]">Scope note:</strong> The vision
                      inference endpoint returns class predictions, softmax probabilities,
                      a Grad-CAM saliency map, and an optional FAO crop link (
                      {result.matched_fao_crop
                        ? `matched to "${result.matched_fao_crop}"`
                        : "no matching FAO yield crop for this specimen"}
                      ). It does not prescribe disease-specific chemical treatments.
                    </p>
                    <p className="text-[11px] text-[#526B5D]">
                      Confirm suspected infections with a qualified agronomist or local
                      agricultural extension office before applying any intervention.
                    </p>
                  </div>
                </div>

                {/* Action Toolbar */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#0C1F17]/12">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={handleCopySummary}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-[#0C1F17]/18 bg-transparent hover:bg-[#0C1F17]/5 text-xs font-mono text-[#0C1F17] transition-colors cursor-pointer focus-ring"
                    >
                      {copied ? (
                        <Check className="w-3.5 h-3.5 text-[#2D5E0D]" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                      <span>{copied ? "Copied" : "Copy Summary"}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        if (onDiagnosisComplete && result) {
                          onDiagnosisComplete(result, preview);
                          setReportAdded(true);
                        }
                      }}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-[#0C1F17]/18 bg-transparent hover:bg-[#0C1F17]/5 text-xs font-mono text-[#0C1F17] transition-colors cursor-pointer focus-ring"
                    >
                      <FileCheck className="w-3.5 h-3.5 text-[#2D5E0D]" />
                      <span>{reportAdded ? "Saved to Report" : "Save to Report"}</span>
                    </button>
                  </div>

                  {onGoToForecaster && (
                    <button
                      type="button"
                      onClick={onGoToForecaster}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#0C1F17] hover:bg-[#193B2C] text-[#F4F0E6] text-xs font-mono uppercase tracking-[0.08em] font-semibold transition-colors cursor-pointer focus-ring"
                    >
                      <span>Proceed to Forecast</span>
                      <ArrowRight className="w-3.5 h-3.5 text-[#B6F25B]" />
                    </button>
                  )}
                </div>
              </motion.div>
            ) : (
              /* Dark Optical Specimen Viewport (Standby) */
              <div
                className="relative rounded-xl bg-[#050D09] text-[#FCFBF7] border border-[#0C1F17] p-8 sm:p-12 flex flex-col justify-between min-h-[420px] overflow-hidden"
                style={{
                  backgroundImage:
                    "linear-gradient(to right, rgba(182, 242, 91, 0.04) 1px, transparent 1px), linear-gradient(to bottom, rgba(182, 242, 91, 0.04) 1px, transparent 1px)",
                  backgroundSize: "32px 32px",
                }}
              >
                {/* Calibrated optical corner brackets */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-4 left-4 w-3.5 h-3.5 border-t border-l border-[#B6F25B]/55"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-4 right-4 w-3.5 h-3.5 border-t border-r border-[#B6F25B]/55"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute bottom-4 left-4 w-3.5 h-3.5 border-b border-l border-[#B6F25B]/55"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute bottom-4 right-4 w-3.5 h-3.5 border-b border-r border-[#B6F25B]/55"
                />

                <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.16em] text-[#8EA496]">
                  <span className="text-[#B6F25B]">Optical Stage &middot; Standby</span>
                  <span>224&times;224&times;3 RGB</span>
                </div>

                <div className="my-auto py-8 flex flex-col items-center text-center space-y-4">
                  <div className="w-14 h-14 rounded-full border border-[#B6F25B]/35 bg-[#0B1B14] flex items-center justify-center text-[#B6F25B]">
                    <Eye className="w-6 h-6" />
                  </div>
                  <div className="space-y-2 max-w-sm">
                    <h2 className="font-display text-2xl sm:text-3xl font-light text-[#FCFBF7]">
                      Awaiting Leaf Specimen
                    </h2>
                    <p className="font-sans text-sm text-[#B1C2B6] leading-relaxed">
                      Load a leaf photograph or select an archival sample to inspect Top-3
                      pathology probabilities and spatial Grad-CAM attribution.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3 pt-5 border-t border-[#FCFBF7]/12 font-mono text-[10px]">
                  <div>
                    <span className="text-[#8EA496] uppercase block">01 · Backbone</span>
                    <span className="text-[#FCFBF7] font-semibold">EfficientNet-B0</span>
                  </div>
                  <div>
                    <span className="text-[#8EA496] uppercase block">02 · Saliency</span>
                    <span className="text-[#FCFBF7] font-semibold">top_conv Grad-CAM</span>
                  </div>
                  <div>
                    <span className="text-[#8EA496] uppercase block">03 · Taxonomy</span>
                    <span className="text-[#B6F25B] font-semibold">62 Classes</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
