"use client";

import React, { useState, useMemo } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import {
  FileText,
  Printer,
  Copy,
  Check,
  Calendar,
  Scan,
  TrendingUp,
  Leaf,
  FlaskConical,
  Sparkles,
  Bug,
  Info,
  RotateCcw,
} from "lucide-react";
import { WorkbenchHeader } from "@/components/workbench/WorkbenchHeader";
import { Button } from "@/components/ui/Button";
import { useAppStore } from "@/store/useAppStore";
import type { DiagnosisResponse, YieldResponse } from "@/types";

interface ReportTabProps {
  diagnosisData: DiagnosisResponse | null;
  yieldData: YieldResponse | null;
}

// Reference global crop commodity prices ($ USD per tonne) — illustrative only
const CROP_COMMODITY_PRICES: Record<string, number> = {
  Apples: 680,
  Bananas: 520,
  Barley: 210,
  Blueberries: 2200,
  "Carrots and turnips": 280,
  Cherries: 1850,
  "Chillies and peppers, green (Capsicum spp. and Pimenta spp.)": 650,
  "Cucumbers and gherkins": 420,
  Dates: 980,
  Grapes: 750,
  "Maize (corn)": 195,
  "Mangoes, guavas and mangosteens": 820,
  Oranges: 460,
  Papayas: 490,
  "Peaches and nectarines": 620,
  Pears: 580,
  Pineapples: 510,
  Potatoes: 220,
  "Pumpkins, squash and gourds": 310,
  Raspberries: 2400,
  Rice: 310,
  Soybeans: 390,
  Spinach: 550,
  Strawberries: 1450,
  Tomatoes: 410,
  Watermelons: 260,
  Wheat: 245,
};

interface PathogenProfile {
  scientificName: string;
  category: string;
  vector: string;
  optimalClimate: string;
  incubation: string;
  tier1Cultural: string;
  tier2Biological: string;
  tier3Chemical: string;
  chemicalDosage: string;
  phiDays: number;
}

function resolvePathogenProfile(diagName: string, isHealthy: boolean): PathogenProfile {
  const lower = diagName.toLowerCase();

  if (isHealthy) {
    return {
      scientificName: "Healthy Foliage Phenotype",
      category: "No Active Disease Detected",
      vector: "None identified",
      optimalClimate: "Within expected vegetative range",
      incubation: "N/A",
      tier1Cultural:
        "Maintain current irrigation scheduling and balanced nutrient management.",
      tier2Biological:
        "Continue routine scouting and preserve beneficial rhizosphere microbes.",
      tier3Chemical:
        "No fungicide or bactericide intervention indicated by the image classifier.",
      chemicalDosage: "None",
      phiDays: 0,
    };
  }

  if (lower.includes("early blight")) {
    return {
      scientificName: "Alternaria solani",
      category: "Fungal (Ascomycete)",
      vector: "Airborne conidia & rain splash from soil residue",
      optimalClimate: "24–29°C with prolonged leaf wetness (>85% RH)",
      incubation: "2–3 days to initial chlorotic halo",
      tier1Cultural:
        "Prune heavily affected lower leaves, sanitize tools between rows, and avoid overhead irrigation.",
      tier2Biological:
        "Evaluate locally registered bio-fungicides such as Bacillus subtilis in consultation with an extension advisor.",
      tier3Chemical:
        "Confirm diagnosis before selecting a registered protectant or systemic fungicide rotated by FRAC group.",
      chemicalDosage: "Per local label rate",
      phiDays: 7,
    };
  }

  if (lower.includes("late blight")) {
    return {
      scientificName: "Phytophthora infestans",
      category: "Oomycete",
      vector: "Airborne sporangia & infected volunteer plant material",
      optimalClimate: "15–20°C with relative humidity above 90%",
      incubation: "3–4 days under cool, wet conditions",
      tier1Cultural:
        "Remove and isolate severely infected plants promptly and manage nearby cull piles.",
      tier2Biological:
        "Improve canopy airflow and consult regional late-blight warning services for preventive timing.",
      tier3Chemical:
        "Consult an accredited agronomist for locally approved oomycete-active fungicides and resistance rotation.",
      chemicalDosage: "Per local label rate",
      phiDays: 3,
    };
  }

  if (lower.includes("bacterial") || lower.includes("spot")) {
    return {
      scientificName: "Xanthomonas spp. (reference)",
      category: "Bacterial Pathogen",
      vector: "Seed-borne inoculum, rain splash & mechanical handling",
      optimalClimate: "25–30°C with heavy rainfall or overhead spray",
      incubation: "4–7 days to water-soaked lesions",
      tier1Cultural:
        "Avoid working in wet foliage and source certified disease-free seed or transplant stock.",
      tier2Biological:
        "Discuss bacteriophage or biological suppressants approved for your region with an extension specialist.",
      tier3Chemical:
        "Use only copper or bactericide products registered locally, following label safety intervals.",
      chemicalDosage: "Per local label rate",
      phiDays: 5,
    };
  }

  if (lower.includes("rust")) {
    return {
      scientificName: "Puccinia spp. (reference)",
      category: "Biotrophic Rust Fungus",
      vector: "Wind-borne urediniospores across regions",
      optimalClimate: "16–23°C with dew duration over 6 hours",
      incubation: "7–10 days until pustules emerge",
      tier1Cultural:
        "Prioritize resistant cultivars in future plantings and manage crop residue after harvest.",
      tier2Biological:
        "Monitor canopy density and humidity closely during susceptible growth stages.",
      tier3Chemical:
        "Consult local agricultural guidelines regarding threshold-based fungicide application.",
      chemicalDosage: "Per local label rate",
      phiDays: 14,
    };
  }

  return {
    scientificName: "Phytopathogenic Foliar Complex",
    category: "Unverified Subtype Reference",
    vector: "Rain splash, wind dispersion, or insect vectors",
    optimalClimate: "Elevated humidity and prolonged leaf wetness",
    incubation: "Variable by host and pathogen",
    tier1Cultural:
      "Isolate symptomatic sectors and increase canopy airflow to shorten leaf-wetness periods.",
    tier2Biological:
      "Review integrated pest management (IPM) guidance tailored to the affected crop.",
    tier3Chemical:
      "Seek laboratory or agronomist confirmation before selecting a crop protection product.",
    chemicalDosage: "Per local label rate",
    phiDays: 7,
  };
}

export const ReportTab: React.FC<ReportTabProps> = ({ diagnosisData, yieldData }) => {
  const prefersReducedMotion = useReducedMotion();
  const [copied, setCopied] = useState(false);
  const [cultivatedHectares, setCultivatedHectares] = useState<number>(10);
  const [useSampleDossier, setUseSampleDossier] = useState(false);

  const originalImagePreview = useAppStore((s) => s.originalImagePreview);

  const hasDiagnosis = Boolean(diagnosisData?.top_prediction);
  const hasYield = Boolean(yieldData?.inputs);
  const isComplete = (hasDiagnosis && hasYield) || useSampleDossier;
  const isSampleMode = useSampleDossier && !(hasDiagnosis && hasYield);

  const effectiveDiag = diagnosisData?.top_prediction || {
    class_name: "Potato — Early Blight (Sample Preview)",
    raw_name: "Potato___Early_blight",
    crop: "Potato",
    disease: "Early Blight",
    probability: 0.964,
    is_healthy: false,
  };

  const effectiveYield = yieldData || {
    predicted_yield_hg_ha: 218400,
    predicted_yield_tonnes_ha: 21.84,
    inputs: {
      Area: "India",
      Item: "Potatoes",
      average_rain_fall_mm_per_year: 788,
      pesticides_tonnes: 3500,
      avg_temp: 17.8,
    },
  };

  const effectiveTop3 = diagnosisData?.top_3 || [
    {
      class_name: "Potato — Early Blight",
      raw_name: "Potato___Early_blight",
      crop: "Potato",
      disease: "Early Blight",
      probability: 0.964,
      is_healthy: false,
    },
    {
      class_name: "Potato — Late Blight",
      raw_name: "Potato___Late_blight",
      crop: "Potato",
      disease: "Late Blight",
      probability: 0.027,
      is_healthy: false,
    },
    {
      class_name: "Potato — Healthy Foliage",
      raw_name: "Potato___healthy",
      crop: "Potato",
      disease: "Healthy",
      probability: 0.009,
      is_healthy: true,
    },
  ];

  const diag = effectiveDiag;
  const diagLabelLower = (diag.raw_name || "").toLowerCase();
  const selectedCrop = effectiveYield.inputs.Item || "Potatoes";
  const matchedExpectedCrop = diagnosisData?.matched_fao_crop ?? (isSampleMode ? "Potatoes" : null);
  const cropMatches = matchedExpectedCrop ? matchedExpectedCrop === selectedCrop : false;

  const baselineHgHa = effectiveYield.predicted_yield_hg_ha;
  const baselineTonnes = effectiveYield.predicted_yield_tonnes_ha;

  let penaltyPct = 0;
  if (diag.is_healthy) {
    penaltyPct = 0.0;
  } else if (diagLabelLower.includes("early") || diagLabelLower.includes("spot")) {
    penaltyPct = 0.2;
  } else {
    penaltyPct = 0.5;
  }

  const adjustedHgHa = cropMatches
    ? Math.round(baselineHgHa * (1.0 - penaltyPct))
    : baselineHgHa;
  const adjustedTonnes = cropMatches
    ? Number((adjustedHgHa / 10000.0).toFixed(2))
    : baselineTonnes;
  const lostTonnes = Number((baselineTonnes - adjustedTonnes).toFixed(2));

  const pathogen = useMemo(
    () => resolvePathogenProfile(diag.class_name, diag.is_healthy),
    [diag.class_name, diag.is_healthy]
  );

  const cropPricePerTonne = CROP_COMMODITY_PRICES[selectedCrop] || 320;
  const grossFarmRevenue = Math.round(baselineTonnes * cultivatedHectares * cropPricePerTonne);
  const estimatedImpactRevenue = Math.round(lostTonnes * cultivatedHectares * cropPricePerTonne);
  const netAdjustedRevenue = Math.round(adjustedTonnes * cultivatedHectares * cropPricePerTonne);

  const reportRefId = useMemo(() => {
    const seed = `${selectedCrop}-${diag.raw_name}-${baselineTonnes}-${adjustedTonnes}`;
    let hash = 0;
    for (let i = 0; i < seed.length; i++) {
      hash = (hash << 5) - hash + seed.charCodeAt(i);
      hash |= 0;
    }
    return `BV-${Math.abs(hash).toString(16).toUpperCase().padStart(8, "0")}`;
  }, [selectedCrop, diag.raw_name, baselineTonnes, adjustedTonnes]);

  const handlePrint = () => {
    window.print();
  };

  const handleCopySummary = () => {
    const text = `BIOVISION AGRONOMIC REPORT (${isSampleMode ? "SAMPLE PREVIEW" : "LIVE SESSION"})
Reference: ${reportRefId}
Date: ${new Date().toLocaleDateString()}
Region / Crop: ${effectiveYield.inputs.Area} — ${selectedCrop}
Host Match: ${cropMatches ? "Matched" : "Distinct / Unmatched"}
Diagnosis: ${diag.class_name} (${(diag.probability * 100).toFixed(1)}%)
Baseline Yield Forecast: ${baselineTonnes} t/ha (${baselineHgHa.toLocaleString()} hg/ha)
Illustrative Penalty: ${cropMatches ? `-${(penaltyPct * 100).toFixed(0)}% (-${lostTonnes} t/ha)` : "Not applied (crop mismatch)"}
Adjusted Scenario Output: ${adjustedTonnes} t/ha
Cultivated Scale: ${cultivatedHectares} ha
Ref. Revenue (Baseline): $${grossFarmRevenue.toLocaleString()} USD (~$${cropPricePerTonne}/t)
Note: Treatment tiers and revenue figures are general reference estimates, not ML model outputs.`;

    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // ================= PREPARATION / INCOMPLETE VIEW =================
  if (!isComplete) {
    return (
      <div className="flex flex-col flex-1">
        <WorkbenchHeader
          eyebrow="Stage 03 · Combined Report"
          title="Agronomic Report"
          titleAccent="Builder."
          description="Combine your latest leaf disease diagnosis and UN FAOSTAT yield forecast into a printable summary sheet with reference context."
        />

        <div className="flex-1 w-full bg-[#F4F0E6] bg-cream-grain text-[#0C1F17] py-10 sm:py-14 px-6 sm:px-10 lg:px-14">
          <div className="max-w-[1380px] mx-auto rounded-[24px] p-8 sm:p-12 bg-[#FAF7F0] border border-[#0C1F17]/12 space-y-8 shadow-[0_14px_38px_-22px_rgba(12,31,23,0.22)]">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#0C1F17]/12">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-[#0C1F17] text-[#B6F25B] flex items-center justify-center shrink-0">
                  <FileText className="w-5 h-5" />
                </div>
                <div className="space-y-0.5">
                  <h2 className="font-display text-2xl sm:text-3xl font-light text-[#0C1F17]">
                    Complete both analyses to generate your report
                  </h2>
                  <p className="font-sans text-sm text-[#4B6356]">
                    Your session results are saved automatically as you move between workbench tools.
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Step 1: Diagnosis */}
              <div
                className={`p-6 rounded-2xl border flex flex-col justify-between gap-6 ${
                  hasDiagnosis
                    ? "bg-[#E9F3DC] border-[#3E7614]/35"
                    : "bg-[#F4F0E6] border-[#0C1F17]/12"
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between font-mono text-[11px]">
                    <span className="text-[#2D5E0D] font-semibold uppercase tracking-[0.12em]">
                      01 &middot; Disease Diagnosis
                    </span>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider ${
                        hasDiagnosis
                          ? "bg-[#3E7614]/15 text-[#28540D]"
                          : "bg-[#FFF4DC] text-[#7A4B00]"
                      }`}
                    >
                      {hasDiagnosis ? "Ready" : "Needed"}
                    </span>
                  </div>

                  <div>
                    <div className="font-display text-2xl text-[#0C1F17]">
                      {hasDiagnosis ? diag.disease : "No leaf analyzed yet"}
                    </div>
                    <p className="text-xs text-[#4B6356] font-mono mt-1">
                      {hasDiagnosis
                        ? `${diag.crop} · ${(diag.probability * 100).toFixed(1)}% confidence`
                        : "Upload a leaf image to obtain class predictions and Grad-CAM."}
                    </p>
                  </div>
                </div>

                <Link href="/diagnosis">
                  <button
                    type="button"
                    className={`w-full py-2.5 px-4 rounded-full font-mono text-xs uppercase tracking-[0.08em] font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                      hasDiagnosis
                        ? "border border-[#0C1F17]/20 text-[#0C1F17] hover:bg-[#0C1F17]/5"
                        : "bg-[#0C1F17] text-[#F4F0E6] hover:bg-[#193B2C]"
                    }`}
                  >
                    <Scan className="w-3.5 h-3.5" />
                    <span>{hasDiagnosis ? "Run Another Diagnosis" : "Open Diagnosis Tool"}</span>
                  </button>
                </Link>
              </div>

              {/* Step 2: Yield Forecast */}
              <div
                className={`p-6 rounded-2xl border flex flex-col justify-between gap-6 ${
                  hasYield
                    ? "bg-[#E9F3DC] border-[#3E7614]/35"
                    : "bg-[#F4F0E6] border-[#0C1F17]/12"
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between font-mono text-[11px]">
                    <span className="text-[#2D5E0D] font-semibold uppercase tracking-[0.12em]">
                      02 &middot; Yield Forecast
                    </span>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider ${
                        hasYield
                          ? "bg-[#3E7614]/15 text-[#28540D]"
                          : "bg-[#FFF4DC] text-[#7A4B00]"
                      }`}
                    >
                      {hasYield ? "Ready" : "Needed"}
                    </span>
                  </div>

                  <div>
                    <div className="font-display text-2xl text-[#0C1F17]">
                      {hasYield
                        ? `${effectiveYield.predicted_yield_tonnes_ha.toFixed(2)} t/ha`
                        : "No forecast computed yet"}
                    </div>
                    <p className="text-xs text-[#4B6356] font-mono mt-1">
                      {hasYield
                        ? `${effectiveYield.inputs.Item} in ${effectiveYield.inputs.Area}`
                        : "Run the UN FAOSTAT forecaster with regional climate inputs."}
                    </p>
                  </div>
                </div>

                <Link href="/forecast">
                  <button
                    type="button"
                    className={`w-full py-2.5 px-4 rounded-full font-mono text-xs uppercase tracking-[0.08em] font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                      hasYield
                        ? "border border-[#0C1F17]/20 text-[#0C1F17] hover:bg-[#0C1F17]/5"
                        : "bg-[#0C1F17] text-[#F4F0E6] hover:bg-[#193B2C]"
                    }`}
                  >
                    <TrendingUp className="w-3.5 h-3.5" />
                    <span>{hasYield ? "Update Forecast" : "Open Yield Forecaster"}</span>
                  </button>
                </Link>
              </div>
            </div>

            {/* Optional Illustrative Sample Preview */}
            <div className="pt-6 border-t border-[#0C1F17]/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <p className="text-xs text-[#4B6356] font-sans">
                Want to preview the printable report layout before running both models?
              </p>
              <button
                type="button"
                onClick={() => setUseSampleDossier(true)}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full border border-[#0C1F17]/20 hover:border-[#2D5E0D] bg-[#F4F0E6] text-xs font-mono text-[#0C1F17] transition-colors cursor-pointer shrink-0"
              >
                <Sparkles className="w-3.5 h-3.5 text-[#3E7614]" />
                <span>Preview Sample Layout</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ================= EDITORIAL PRINTABLE DOSSIER =================
  return (
    <div className="flex flex-col flex-1">
      <div className="print:hidden">
        <WorkbenchHeader
          eyebrow="Stage 03 · Printable Summary"
          title="Combined Agronomic"
          titleAccent="Report."
          description={
            isSampleMode
              ? "Illustrative sample layout demonstrating report structure. Run live Diagnosis and Yield Forecast tools to populate your own data."
              : "Synthesized view of your session's foliar disease diagnosis, yield forecast, and reference context."
          }
          badge={
            <div className="flex flex-wrap items-center gap-2">
              {isSampleMode && (
                <button
                  type="button"
                  onClick={() => setUseSampleDossier(false)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-[#F4F1E8]/20 text-xs font-mono text-[#F4F1E8] hover:border-[#B6F25B]/50 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Exit Sample</span>
                </button>
              )}
              <Button
                variant="outline"
                size="sm"
                onClick={handleCopySummary}
                className="gap-1.5 font-mono text-xs border-[#F4F1E8]/20 text-[#F4F1E8]"
              >
                {copied ? (
                  <Check className="w-3.5 h-3.5 text-[#B6F25B]" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
                <span>{copied ? "Copied" : "Copy Text"}</span>
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={handlePrint}
                className="gap-1.5 font-mono text-xs font-semibold bg-[#B6F25B] text-[#07120D]"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print / Save PDF</span>
              </Button>
            </div>
          }
        />
      </div>

      <div className="flex-1 w-full bg-[#F4F0E6] bg-cream-grain py-10 sm:py-14 px-6 sm:px-10 lg:px-14 print:bg-white print:p-0">
        <div className="max-w-[1380px] mx-auto">
      {/* Cream Paper Report Document */}
      <motion.article
        initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="rounded-[26px] bg-[#FAF7F0] text-[#0C1F17] border border-[#0C1F17]/12 p-6 sm:p-10 lg:p-14 space-y-11 shadow-[0_24px_60px_-24px_rgba(12,31,23,0.28)] print:shadow-none print:border-none print:rounded-none print:p-0 print:bg-white"
      >
        {/* Sample Preview Banner */}
        {isSampleMode && (
          <div className="p-3.5 rounded-xl bg-[#FFF4DC] border border-[#D49724]/40 flex items-center gap-2.5 text-xs font-mono text-[#6B470D] print:break-inside-avoid">
            <Info className="w-4 h-4 shrink-0 text-[#B98220]" />
            <span>
              <strong>Sample Preview:</strong> Showing illustrative Potato Early Blight data,
              not live model inference.
            </span>
          </div>
        )}

        {/* Document Letterhead */}
        <header className="print-keep flex flex-col sm:flex-row sm:items-start justify-between gap-6 pb-8 border-b border-[#0C1F17]/15 print:break-inside-avoid print:pb-5">
          <div className="space-y-2">
            <div className="flex items-center gap-2.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#3E7614]" />
              <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#2D5E0D] font-semibold">
                BioVision Agronomic Report
              </span>
            </div>
            <h2 className="font-display font-light text-3xl sm:text-5xl text-[#0C1F17] tracking-tight leading-none">
              Field Assessment Summary
            </h2>
            <p className="font-sans text-sm text-[#4B6356]">
              Foliar disease classification paired with UN FAOSTAT harvest regression
            </p>
          </div>

          <div className="text-left sm:text-right space-y-1.5 font-mono text-xs text-[#4B6356] shrink-0">
            <div className="flex items-center sm:justify-end gap-1.5 text-[#0C1F17] font-semibold">
              <Calendar className="w-3.5 h-3.5 text-[#3E7614]" />
              <span>{new Date().toLocaleDateString(undefined, { dateStyle: "long" })}</span>
            </div>
            <div>Ref: {reportRefId}</div>
            <div className="text-[11px]">
              Host check:{" "}
              <span className="text-[#0C1F17] font-semibold">
                {cropMatches ? "Diagnosis & forecast match" : "Separate crops"}
              </span>
            </div>
          </div>
        </header>

        {/* 01. Specimen & Grad-CAM */}
        <section className="space-y-4 print:break-inside-avoid">
          <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-[#2D5E0D] font-semibold">
            <span>01 &middot; Specimen &amp; Saliency Overview</span>
            <span className="text-[#5B7266] font-normal">EfficientNet-B0 · top_conv</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div className="p-3.5 rounded-2xl bg-[#EAE4D6]/65 border border-[#0C1F17]/10 space-y-2.5">
              <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-wider text-[#4B6356]">
                <span>Uploaded Leaf Specimen</span>
                <span>224&times;224 Input</span>
              </div>
              <div className="relative aspect-[4/3] rounded-xl overflow-hidden bg-[#07120D]">
                <Image
                  src={originalImagePreview || "/hero/leaf.webp"}
                  alt="Uploaded leaf specimen"
                  fill
                  unoptimized
                  className="object-cover"
                />
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-[#EAE4D6]/65 border border-[#0C1F17]/10 space-y-2.5">
              <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-wider text-[#2D5E0D]">
                <span>Grad-CAM Attention Overlay</span>
                <span>Model Saliency</span>
              </div>
              <div className="relative aspect-[4/3] rounded-xl overflow-hidden bg-[#07120D]">
                <Image
                  src={diagnosisData?.gradcam_image || "/hero/leaf-gradcam.webp"}
                  alt="Grad-CAM saliency overlay"
                  fill
                  unoptimized
                  className="object-cover"
                />
              </div>
            </div>
          </div>
        </section>

        {/* 02. Top-3 Differential Table */}
        <section className="space-y-4 pt-6 border-t border-[#0C1F17]/12 print:break-inside-avoid">
          <div className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#2D5E0D] font-semibold">
            02 &middot; Top-3 Vision Predictions
          </div>

          <div className="rounded-2xl border border-[#0C1F17]/12 divide-y divide-[#0C1F17]/10 overflow-hidden bg-white/60">
            {effectiveTop3.map((pred, i) => (
              <div
                key={pred.raw_name || i}
                className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="w-7 h-7 rounded-full bg-[#EAE4D6] flex items-center justify-center font-mono text-[11px] font-semibold text-[#0C1F17] shrink-0">
                    0{i + 1}
                  </span>
                  <div className="min-w-0">
                    <div className="font-display text-lg text-[#0C1F17] truncate">
                      {pred.class_name}
                    </div>
                    <div className="font-mono text-[11px] text-[#526B5D]">
                      {pred.crop} &middot; {pred.is_healthy ? "Healthy class" : "Disease class"}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3 sm:w-56 shrink-0">
                  <div className="flex-1 h-2 rounded-full bg-[#0C1F17]/10 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        i === 0 ? "bg-[#3E7614]" : "bg-[#0C1F17]/28"
                      }`}
                      style={{
                        width: `${Math.min(100, Math.max(2, pred.probability * 100))}%`,
                      }}
                    />
                  </div>
                  <span className="font-mono text-xs font-semibold text-[#0C1F17] w-14 text-right tabular-nums">
                    {(pred.probability * 100).toFixed(1)}%
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 03. Quantitative Yield Synthesis */}
        <section className="space-y-4 pt-6 border-t border-[#0C1F17]/12 print:break-inside-avoid">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#2D5E0D] font-semibold">
              03 &middot; Harvest Forecast &amp; Illustrative Disease Scenario
            </span>
            <span className="font-mono text-[10px] text-[#5B7266]">
              Heuristic adjustment only — not a separate ML output
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-4 rounded-2xl bg-[#EAE4D6]/60 border border-[#0C1F17]/10 space-y-1">
              <span className="font-mono text-[10px] uppercase text-[#526B5D]">
                Diagnosed Class
              </span>
              <div className="font-display text-xl text-[#0C1F17]">{diag.disease}</div>
              <div className="font-mono text-[11px] text-[#2D5E0D]">
                {(diag.probability * 100).toFixed(1)}% confidence
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-[#EAE4D6]/60 border border-[#0C1F17]/10 space-y-1">
              <span className="font-mono text-[10px] uppercase text-[#526B5D]">
                FAO Model Baseline
              </span>
              <div className="font-display text-xl text-[#0C1F17] tabular-nums">
                {baselineTonnes} t/ha
              </div>
              <div className="font-mono text-[11px] text-[#526B5D] tabular-nums">
                {baselineHgHa.toLocaleString()} hg/ha
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-[#EAE4D6]/60 border border-[#0C1F17]/10 space-y-1">
              <span className="font-mono text-[10px] uppercase text-[#9A3A30]">
                Heuristic Penalty
              </span>
              <div className="font-display text-xl text-[#9A3A30] tabular-nums">
                {cropMatches ? `-${(penaltyPct * 100).toFixed(0)}%` : "N/A"}
              </div>
              <div className="font-mono text-[11px] text-[#526B5D]">
                {cropMatches ? `-${lostTonnes} t/ha est.` : "Crops differ"}
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-[#0C1F17] text-[#F4F0E6] space-y-1">
              <span className="font-mono text-[10px] uppercase text-[#B6F25B]">
                Scenario Output
              </span>
              <div className="font-display text-2xl text-[#F4F0E6] tabular-nums">
                {adjustedTonnes} t/ha
              </div>
              <div className="font-mono text-[11px] text-[#B1C2B6] tabular-nums">
                {adjustedHgHa.toLocaleString()} hg/ha
              </div>
            </div>
          </div>

          {/* Interactive Cultivated Scale Estimator */}
          <div className="p-5 rounded-2xl bg-white/60 border border-[#0C1F17]/12 space-y-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2 text-xs font-mono">
                <span className="inline-flex items-center gap-1.5 text-[#355243] uppercase tracking-wider">
                  <Leaf className="w-3.5 h-3.5 text-[#3E7614]" />
                  <span>Farm Area</span>
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-[#EAE4D6] text-[#0C1F17] font-semibold tabular-nums">
                  {cultivatedHectares} ha
                </span>
              </div>
              <input
                type="range"
                min="1"
                max="250"
                step="1"
                value={cultivatedHectares}
                onChange={(e) => setCultivatedHectares(Number(e.target.value))}
                aria-label="Cultivated farm area in hectares"
                className="w-full h-1.5 rounded-full bg-[#0C1F17]/14 appearance-none cursor-pointer accent-[#2D5E0D] print:hidden"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-[#0C1F17]/10 font-mono text-xs">
              <div>
                <span className="text-[10px] text-[#526B5D] uppercase block">
                  Baseline Value (Ref.)
                </span>
                <span className="text-base font-semibold text-[#0C1F17] tabular-nums">
                  ${grossFarmRevenue.toLocaleString()}
                </span>
              </div>
              <div>
                <span className="text-[10px] text-[#9A3A30] uppercase block">
                  Potential Impact (Est.)
                </span>
                <span className="text-base font-semibold text-[#9A3A30] tabular-nums">
                  -${estimatedImpactRevenue.toLocaleString()}
                </span>
              </div>
              <div>
                <span className="text-[10px] text-[#2D5E0D] uppercase block">
                  Adjusted Value (Est.)
                </span>
                <span className="text-base font-semibold text-[#2D5E0D] tabular-nums">
                  ${netAdjustedRevenue.toLocaleString()}
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* 04. Pathogen Reference Profile & General Management Guidance */}
        <section className="space-y-4 pt-6 border-t border-[#0C1F17]/12 print:break-inside-avoid">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#2D5E0D] font-semibold">
              04 &middot; General Pathogen Reference &amp; Considerations
            </span>
            <span className="font-mono text-[10px] text-[#5B7266]">
              Static reference — verify locally
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div className="p-4 rounded-xl bg-[#EAE4D6]/60 border border-[#0C1F17]/10 space-y-1">
              <span className="font-mono text-[10px] uppercase text-[#526B5D] inline-flex items-center gap-1.5">
                <Bug className="w-3.5 h-3.5 text-[#3E7614]" />
                <span>Reference Pathogen</span>
              </span>
              <div className="font-display text-lg italic text-[#0C1F17]">
                {pathogen.scientificName}
              </div>
              <div className="text-[11px] text-[#4B6356]">{pathogen.vector}</div>
            </div>

            <div className="p-4 rounded-xl bg-[#EAE4D6]/60 border border-[#0C1F17]/10 space-y-1">
              <span className="font-mono text-[10px] uppercase text-[#526B5D] inline-flex items-center gap-1.5">
                <FlaskConical className="w-3.5 h-3.5 text-[#274F39]" />
                <span>Typical Climate Window</span>
              </span>
              <div className="font-sans text-[#0C1F17] font-medium leading-relaxed">
                {pathogen.optimalClimate}
              </div>
            </div>

            <div className="p-4 rounded-xl bg-[#EAE4D6]/60 border border-[#0C1F17]/10 space-y-1">
              <span className="font-mono text-[10px] uppercase text-[#526B5D] inline-flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-[#B98220]" />
                <span>Typical Incubation</span>
              </span>
              <div className="font-sans text-[#0C1F17] font-medium leading-relaxed">
                {pathogen.incubation}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-1">
            <div className="p-4 rounded-xl bg-white/60 border border-[#0C1F17]/10 space-y-1.5">
              <span className="font-mono text-[10px] uppercase tracking-wider text-[#2D5E0D] font-semibold">
                1. Cultural Practices
              </span>
              <p className="text-xs text-[#355243] leading-relaxed font-sans">
                {pathogen.tier1Cultural}
              </p>
            </div>
            <div className="p-4 rounded-xl bg-white/60 border border-[#0C1F17]/10 space-y-1.5">
              <span className="font-mono text-[10px] uppercase tracking-wider text-[#274F39] font-semibold">
                2. Biological &amp; IPM
              </span>
              <p className="text-xs text-[#355243] leading-relaxed font-sans">
                {pathogen.tier2Biological}
              </p>
            </div>
            <div className="p-4 rounded-xl bg-white/60 border border-[#0C1F17]/10 space-y-1.5">
              <span className="font-mono text-[10px] uppercase tracking-wider text-[#7A4B00] font-semibold">
                3. Chemical Verification
              </span>
              <p className="text-xs text-[#355243] leading-relaxed font-sans">
                {pathogen.tier3Chemical}
              </p>
              <div className="font-mono text-[10px] text-[#526B5D] pt-1">
                {pathogen.chemicalDosage}
                {pathogen.phiDays > 0 ? ` · Ref. PHI: ${pathogen.phiDays} days` : ""}
              </div>
            </div>
          </div>
        </section>

        {/* 05. Recorded FAO Model Inputs */}
        <section className="space-y-4 pt-6 border-t border-[#0C1F17]/12 print:break-inside-avoid">
          <div className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#2D5E0D] font-semibold">
            05 &middot; Yield Model Input Parameters
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 rounded-2xl bg-[#EAE4D6]/60 border border-[#0C1F17]/10 font-mono text-xs">
            <div>
              <span className="text-[10px] text-[#526B5D] uppercase block">Country / Region</span>
              <span className="text-[#0C1F17] font-semibold">{effectiveYield.inputs.Area}</span>
            </div>
            <div>
              <span className="text-[10px] text-[#526B5D] uppercase block">Annual Rainfall</span>
              <span className="text-[#0C1F17] font-semibold tabular-nums">
                {effectiveYield.inputs.average_rain_fall_mm_per_year} mm/yr
              </span>
            </div>
            <div>
              <span className="text-[10px] text-[#526B5D] uppercase block">Pesticides</span>
              <span className="text-[#0C1F17] font-semibold tabular-nums">
                {effectiveYield.inputs.pesticides_tonnes.toLocaleString()} t
              </span>
            </div>
            <div>
              <span className="text-[10px] text-[#526B5D] uppercase block">Mean Temp</span>
              <span className="text-[#0C1F17] font-semibold tabular-nums">
                {effectiveYield.inputs.avg_temp} °C
              </span>
            </div>
          </div>
        </section>

        {/* Disclaimer + QR Verification Footer */}
        <footer className="print-keep pt-6 border-t border-[#0C1F17]/12 flex flex-col sm:flex-row sm:items-center justify-between gap-6 text-[11px] text-[#526B5D] font-sans print:break-inside-avoid">
          <div className="space-y-2 max-w-2xl">
            <p className="leading-relaxed">
              <strong className="text-[#0C1F17]">Disclaimer:</strong> BioVision is a
              decision-support tool built on EfficientNet-B0 and UN FAOSTAT Random Forest
              regression (1990–2013). Reference guidance, heuristic yield penalties, and
              commodity valuations are illustrative only and should be verified by an accredited
              agronomist.
            </p>
          </div>
        </footer>
      </motion.article>
        </div>
      </div>
    </div>
  );
};
