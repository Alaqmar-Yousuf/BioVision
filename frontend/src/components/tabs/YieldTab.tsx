"use client";

import React, { useState, useEffect, useCallback, useTransition } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Cell,
  CartesianGrid,
} from "recharts";
import {
  TrendingUp,
  CloudRain,
  Thermometer,
  FlaskConical,
  RefreshCw,
  AlertCircle,
  BarChart2,
  FileText,
  Info,
} from "lucide-react";
import { API_BASE_URL } from "@/config/api";
import defaultSchema from "@/config/schema.json";
import { WorkbenchHeader } from "@/components/workbench/WorkbenchHeader";
import { BioVisionMark } from "@/components/brand/BioVisionMark";
import { SearchableSelect } from "@/components/ui/SearchableSelect";
import { CountUp } from "@/components/ui/CountUp";
import { useAppStore } from "@/store/useAppStore";
import type { YieldInputs, YieldResponse, FeatureSchema, YieldMetrics } from "@/types";

interface YieldTabProps {
  onYieldComplete?: (yieldData: YieldResponse) => void;
  preselectedCrop?: string | null;
}

const REFERENCE_CROP_MEDIANS: Record<string, { median_t_ha: number; median_hg_ha: number }> = {
  Apples: { median_t_ha: 15.2, median_hg_ha: 152000 },
  Bananas: { median_t_ha: 20.8, median_hg_ha: 208000 },
  Barley: { median_t_ha: 3.2, median_hg_ha: 32000 },
  Blueberries: { median_t_ha: 6.5, median_hg_ha: 65000 },
  "Carrots and turnips": { median_t_ha: 28.4, median_hg_ha: 284000 },
  Cherries: { median_t_ha: 8.9, median_hg_ha: 89000 },
  "Chillies and peppers, green (Capsicum spp. and Pimenta spp.)": {
    median_t_ha: 16.5,
    median_hg_ha: 165000,
  },
  "Cucumbers and gherkins": { median_t_ha: 22.1, median_hg_ha: 221000 },
  Dates: { median_t_ha: 7.4, median_hg_ha: 74000 },
  Grapes: { median_t_ha: 10.3, median_hg_ha: 103000 },
  "Maize (corn)": { median_t_ha: 4.8, median_hg_ha: 48000 },
  "Mangoes, guavas and mangosteens": { median_t_ha: 11.2, median_hg_ha: 112000 },
  Oranges: { median_t_ha: 18.6, median_hg_ha: 186000 },
  Papayas: { median_t_ha: 35.0, median_hg_ha: 350000 },
  "Peaches and nectarines": { median_t_ha: 14.1, median_hg_ha: 141000 },
  Pears: { median_t_ha: 16.7, median_hg_ha: 167000 },
  Pineapples: { median_t_ha: 42.0, median_hg_ha: 420000 },
  Potatoes: { median_t_ha: 21.8, median_hg_ha: 218000 },
  "Pumpkins, squash and gourds": { median_t_ha: 14.9, median_hg_ha: 149000 },
  Raspberries: { median_t_ha: 5.6, median_hg_ha: 56000 },
  Rice: { median_t_ha: 4.2, median_hg_ha: 42000 },
  Soybeans: { median_t_ha: 2.7, median_hg_ha: 27000 },
  Spinach: { median_t_ha: 18.0, median_hg_ha: 180000 },
  Strawberries: { median_t_ha: 19.5, median_hg_ha: 195000 },
  Tomatoes: { median_t_ha: 34.2, median_hg_ha: 342000 },
  Watermelons: { median_t_ha: 28.0, median_hg_ha: 280000 },
  Wheat: { median_t_ha: 3.4, median_hg_ha: 34000 },
};

const RAIN_BOUNDS = {
  min: defaultSchema.average_rain_fall_mm_per_year.min,
  max: defaultSchema.average_rain_fall_mm_per_year.max,
  median: defaultSchema.average_rain_fall_mm_per_year.median,
};

const PEST_BOUNDS = {
  min: defaultSchema.pesticides_tonnes.min,
  max: defaultSchema.pesticides_tonnes.max,
  median: defaultSchema.pesticides_tonnes.median,
};

const TEMP_BOUNDS = {
  min: defaultSchema.avg_temp.min,
  max: defaultSchema.avg_temp.max,
  median: defaultSchema.avg_temp.median,
};

const pestToLogSlider = (val: number) => {
  const safeVal = Math.max(PEST_BOUNDS.min, Math.min(PEST_BOUNDS.max, val));
  return Math.log(safeVal / PEST_BOUNDS.min) / Math.log(PEST_BOUNDS.max / PEST_BOUNDS.min);
};

const logSliderToPest = (sliderVal: number) => {
  const exp = Math.max(0, Math.min(1, sliderVal));
  const res = PEST_BOUNDS.min * Math.pow(PEST_BOUNDS.max / PEST_BOUNDS.min, exp);
  return res < 10 ? Math.round(res * 100) / 100 : Math.round(res);
};

export const YieldTab: React.FC<YieldTabProps> = ({ onYieldComplete, preselectedCrop }) => {
  const prefersReducedMotion = useReducedMotion();
  const serverStatus = useAppStore((s) => s.serverStatus);
  const [countries, setCountries] = useState<string[]>(defaultSchema.Area?.options || []);
  const [crops, setCrops] = useState<string[]>(defaultSchema.Item?.options || []);
  const [, startTransition] = useTransition();

  const [formData, setFormData] = useState<YieldInputs>({
    Area: "India",
    Item: "Potatoes",
    average_rain_fall_mm_per_year: RAIN_BOUNDS.median,
    pesticides_tonnes: PEST_BOUNDS.median,
    avg_temp: TEMP_BOUNDS.median,
  });

  const [fieldErrors, setFieldErrors] = useState<Partial<Record<keyof YieldInputs, string>>>({});
  const [forecast, setForecast] = useState<YieldResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [modelMetrics, setModelMetrics] = useState<YieldMetrics | null>(null);
  const [displayUnit, setDisplayUnit] = useState<"tonnes" | "hg">("tonnes");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const raf = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(raf);
  }, []);

  useEffect(() => {
    if (!preselectedCrop) return;
    const raf = requestAnimationFrame(() => {
      startTransition(() => {
        setFormData((prev) => {
          if (prev.Item === preselectedCrop) return prev;
          return { ...prev, Item: preselectedCrop };
        });
      });
    });
    return () => cancelAnimationFrame(raf);
  }, [preselectedCrop]);

  useEffect(() => {
    let isMounted = true;
    const loadMetadata = async () => {
      try {
        const [schemaRes, metricsRes] = await Promise.all([
          fetch(`${API_BASE_URL}/api/schema`, { cache: "no-store" }),
          fetch(`${API_BASE_URL}/api/metrics`, { cache: "no-store" }),
        ]);

        if (schemaRes.ok && isMounted) {
          const s: FeatureSchema = await schemaRes.json();
          if (s.Area?.options) setCountries(s.Area.options);
          if (s.Item?.options) setCrops(s.Item.options);
        }

        if (metricsRes.ok && isMounted) {
          const m = await metricsRes.json();
          if (m.yield) setModelMetrics(m.yield);
        }
      } catch (err) {
        console.warn("Using offline schema fallback:", err);
      }
    };

    loadMetadata();
    return () => {
      isMounted = false;
    };
  }, []);

  const validateForm = useCallback((): boolean => {
    const next: Partial<Record<keyof YieldInputs, string>> = {};
    if (!formData.Area) next.Area = "Select a country or region.";
    if (!formData.Item) next.Item = "Select a supported FAO crop.";
    if (
      !Number.isFinite(formData.average_rain_fall_mm_per_year) ||
      formData.average_rain_fall_mm_per_year < RAIN_BOUNDS.min ||
      formData.average_rain_fall_mm_per_year > RAIN_BOUNDS.max
    ) {
      next.average_rain_fall_mm_per_year = `Enter rainfall between ${RAIN_BOUNDS.min} and ${RAIN_BOUNDS.max.toLocaleString()} mm/yr.`;
    }
    if (
      !Number.isFinite(formData.pesticides_tonnes) ||
      formData.pesticides_tonnes < PEST_BOUNDS.min ||
      formData.pesticides_tonnes > PEST_BOUNDS.max
    ) {
      next.pesticides_tonnes = `Enter pesticides between ${PEST_BOUNDS.min} and ${PEST_BOUNDS.max.toLocaleString()} tonnes.`;
    }
    if (
      !Number.isFinite(formData.avg_temp) ||
      formData.avg_temp < TEMP_BOUNDS.min ||
      formData.avg_temp > TEMP_BOUNDS.max
    ) {
      next.avg_temp = `Enter temperature between ${TEMP_BOUNDS.min} and ${TEMP_BOUNDS.max} °C.`;
    }
    setFieldErrors(next);
    return Object.keys(next).length === 0;
  }, [formData]);

  const handleForecast = useCallback(async () => {
    if (!validateForm()) return;

    if (serverStatus === "offline") {
      setError(
        "The BioVision inference backend is currently offline. Start the FastAPI service or retry once it is online."
      );
      return;
    }

    setLoading(true);
    setError(null);

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 15000);

    try {
      const res = await fetch(`${API_BASE_URL}/api/forecast`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
        signal: controller.signal,
      });

      if (!res.ok) {
        const errJson = await res.json().catch(() => ({}));
        throw new Error(errJson.detail || `Server responded with status ${res.status}`);
      }

      const data: YieldResponse = await res.json();
      setForecast(data);
      onYieldComplete?.(data);
    } catch (err) {
      if (err instanceof Error && err.name === "AbortError") {
        setError(
          "Forecast request timed out after 15 seconds. The backend may be waking up or unreachable. Please retry."
        );
      } else {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to reach the BioVision forecast service."
        );
      }
    } finally {
      clearTimeout(timeoutId);
      setLoading(false);
    }
  }, [formData, onYieldComplete, serverStatus, validateForm]);

  const activeCrop = forecast?.inputs?.Item || formData.Item;
  const cropBenchmark = REFERENCE_CROP_MEDIANS[activeCrop] || {
    median_t_ha: 15.0,
    median_hg_ha: 150000,
  };

  const deltaPct = forecast
    ? ((forecast.predicted_yield_tonnes_ha - cropBenchmark.median_t_ha) /
        cropBenchmark.median_t_ha) *
      100
    : 0;

  const comparisonData = forecast
    ? [
        {
          label: "Predicted",
          value: Number(
            (displayUnit === "tonnes"
              ? forecast.predicted_yield_tonnes_ha
              : forecast.predicted_yield_hg_ha
            ).toFixed(2)
          ),
        },
        {
          label: "Ref. Median",
          value:
            displayUnit === "tonnes"
              ? cropBenchmark.median_t_ha
              : cropBenchmark.median_hg_ha,
        },
      ]
    : [];

  return (
    <div className="flex flex-col flex-1">
      {/* Deep Forest Editorial Header Band */}
      <WorkbenchHeader
        eyebrow="Stage 02 · UN FAOSTAT Regression"
        title="Crop Yield"
        titleAccent="Forecasting."
        description="Estimate expected harvest yield across 26 FAO crops and 98 countries using historical rainfall, pesticide volume, and mean annual temperature."
        badge={
          <div className="flex flex-wrap items-center gap-2.5">
            <div
              role="group"
              aria-label="Preferred yield unit"
              className="inline-flex items-center gap-1 p-1 rounded-full bg-[#0B1B14] border border-[#F4F1E8]/14"
            >
              <button
                type="button"
                aria-pressed={displayUnit === "tonnes"}
                onClick={() => setDisplayUnit("tonnes")}
                className={`px-3 py-1 rounded-full text-[11px] font-mono transition-colors cursor-pointer focus-ring ${
                  displayUnit === "tonnes"
                    ? "bg-[#B6F25B] text-[#07120D] font-semibold"
                    : "text-[#B1C2B6] hover:text-[#F4F1E8]"
                }`}
              >
                tonnes/ha
              </button>
              <button
                type="button"
                aria-pressed={displayUnit === "hg"}
                onClick={() => setDisplayUnit("hg")}
                className={`px-3 py-1 rounded-full text-[11px] font-mono transition-colors cursor-pointer focus-ring ${
                  displayUnit === "hg"
                    ? "bg-[#B6F25B] text-[#07120D] font-semibold"
                    : "text-[#B1C2B6] hover:text-[#F4F1E8]"
                }`}
              >
                hg/ha
              </button>
            </div>

            <div className="inline-flex items-center gap-2.5 px-4 py-2 rounded-full bg-[#0B1B14] border border-[#F4F1E8]/14 font-mono text-[11px] text-[#B1C2B6]">
              <span className="w-2 h-2 rounded-full bg-[#34D399]" />
              <span>
                R² {modelMetrics?.test_r2 ? modelMetrics.test_r2.toFixed(4) : "0.9022"} &middot;{" "}
                31,621 Records
              </span>
            </div>
          </div>
        }
      />

      {/* Natural Cream Ledger + Dark Projection Console */}
      <div className="flex-1 w-full bg-[#F4F0E6] bg-cream-grain text-[#0C1F17] py-8 sm:py-12 px-6 sm:px-10 lg:px-14">
        <div className="max-w-[1380px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* LEFT (6 Cols): Structured Paper Control Ledger */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleForecast();
            }}
            noValidate
            className="lg:col-span-6 rounded-xl p-6 sm:p-8 bg-[#FCFBF7] border border-[#0C1F17]/14 space-y-7"
          >
            {/* Group 1: Geography & Crop */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#2D5E0D] font-semibold">
                  01 &middot; Geography &amp; Crop
                </span>
                <span className="font-mono text-[10px] text-[#5B7266]">
                  {countries.length} regions &middot; {crops.length} crops
                </span>
              </div>

              {serverStatus === "offline" && !error && (
                <div
                  role="status"
                  className="p-3.5 rounded-xl bg-[#FDF0EE] border border-[#C64B3E]/30 flex items-start gap-2.5 text-xs text-[#8D2B22]"
                >
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-[#C64B3E]" />
                  <div>
                    <span className="font-semibold text-[#6F1E16]">Backend Offline: </span>
                    <span>
                      The inference service is currently unreachable. Forecasts will resume once
                      the backend is online.
                    </span>
                  </div>
                </div>
              )}

              {preselectedCrop && formData.Item === preselectedCrop && (
                <div className="px-3.5 py-2 rounded-xl bg-[#E2F3D1] border border-[#3E7614]/25 font-mono text-[11px] text-[#28540D]">
                  Crop pre-filled from your latest leaf diagnosis: {preselectedCrop}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <SearchableSelect
                    label="Country / Region"
                    tone="light"
                    options={countries}
                    value={formData.Area}
                    onChange={(v) => {
                      setFormData((prev) => ({ ...prev, Area: v }));
                      setFieldErrors((e) => ({ ...e, Area: undefined }));
                    }}
                    placeholder="Search country..."
                  />
                  {fieldErrors.Area && (
                    <p className="text-[11px] font-mono text-[#B84237]">{fieldErrors.Area}</p>
                  )}
                </div>

                <div className="space-y-1">
                  <SearchableSelect
                    label="FAO Crop Item"
                    tone="light"
                    options={crops}
                    value={formData.Item}
                    onChange={(v) => {
                      setFormData((prev) => ({ ...prev, Item: v }));
                      setFieldErrors((e) => ({ ...e, Item: undefined }));
                    }}
                    placeholder="Search crop..."
                  />
                  {fieldErrors.Item && (
                    <p className="text-[11px] font-mono text-[#B84237]">{fieldErrors.Item}</p>
                  )}
                </div>
              </div>
            </div>

            {/* Group 2: Agro-Climatic Numeric Inputs */}
            <div className="space-y-6 pt-6 border-t border-[#0C1F17]/10">
              <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#2D5E0D] font-semibold block">
                02 &middot; Agro-Climatic Parameters
              </span>

              {/* Annual Rainfall */}
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label
                    htmlFor="rainfall-input"
                    className="text-xs font-mono uppercase tracking-[0.1em] text-[#355243] flex items-center gap-2"
                  >
                    <CloudRain className="w-4 h-4 text-[#236B8E]" />
                    <span>Annual Rainfall</span>
                  </label>
                  <div className="flex items-center gap-1.5">
                    <input
                      id="rainfall-input"
                      type="number"
                      min={RAIN_BOUNDS.min}
                      max={RAIN_BOUNDS.max}
                      step="1"
                      value={formData.average_rain_fall_mm_per_year}
                      onChange={(e) => {
                        setFormData((prev) => ({
                          ...prev,
                          average_rain_fall_mm_per_year: Number(e.target.value),
                        }));
                        setFieldErrors((err) => ({
                          ...err,
                          average_rain_fall_mm_per_year: undefined,
                        }));
                      }}
                      className="w-24 px-2.5 py-1.5 rounded-lg bg-[#F4F0E6] border border-[#0C1F17]/18 text-right font-mono text-xs text-[#0C1F17] tabular-nums focus:outline-none focus:border-[#2D5E0D]"
                    />
                    <span className="font-mono text-[11px] text-[#526B5D]">mm/yr</span>
                  </div>
                </div>

                <input
                  type="range"
                  min={RAIN_BOUNDS.min}
                  max={RAIN_BOUNDS.max}
                  step="10"
                  value={Math.min(
                    RAIN_BOUNDS.max,
                    Math.max(
                      RAIN_BOUNDS.min,
                      formData.average_rain_fall_mm_per_year || RAIN_BOUNDS.min
                    )
                  )}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      average_rain_fall_mm_per_year: Number(e.target.value),
                    }))
                  }
                  aria-label="Annual rainfall slider"
                  className="w-full h-1.5 rounded-full bg-[#0C1F17]/14 appearance-none cursor-pointer accent-[#2D5E0D]"
                />

                <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] font-mono text-[#5B7266]">
                  <span>
                    Training range: {RAIN_BOUNDS.min}–{RAIN_BOUNDS.max.toLocaleString()} mm/yr
                  </span>
                  <div className="flex items-center gap-1.5">
                    {[
                      { label: "Arid (400)", val: 400 },
                      { label: `Median (${RAIN_BOUNDS.median})`, val: RAIN_BOUNDS.median },
                      { label: "Wet (2,400)", val: 2400 },
                    ].map((p) => (
                      <button
                        key={p.label}
                        type="button"
                        onClick={() =>
                          setFormData((prev) => ({
                            ...prev,
                            average_rain_fall_mm_per_year: p.val,
                          }))
                        }
                        className="px-2 py-0.5 rounded-md border border-[#0C1F17]/12 hover:border-[#2D5E0D] hover:text-[#0C1F17] transition-colors cursor-pointer"
                      >
                        {p.label}
                      </button>
                    ))}
                  </div>
                </div>
                {fieldErrors.average_rain_fall_mm_per_year && (
                  <p className="text-[11px] font-mono text-[#B84237]">
                    {fieldErrors.average_rain_fall_mm_per_year}
                  </p>
                )}
              </div>

              {/* Pesticides Applied */}
              <div className="space-y-2.5 pt-5 border-t border-[#0C1F17]/10">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label
                    htmlFor="pesticides-input"
                    className="text-xs font-mono uppercase tracking-[0.1em] text-[#355243] flex items-center gap-2"
                  >
                    <FlaskConical className="w-4 h-4 text-[#9E6A10]" />
                    <span>Pesticides Applied</span>
                  </label>
                  <div className="flex items-center gap-1.5">
                    <input
                      id="pesticides-input"
                      type="number"
                      min={PEST_BOUNDS.min}
                      max={PEST_BOUNDS.max}
                      step="any"
                      value={formData.pesticides_tonnes}
                      onChange={(e) => {
                        setFormData((prev) => ({
                          ...prev,
                          pesticides_tonnes: Number(e.target.value),
                        }));
                        setFieldErrors((err) => ({ ...err, pesticides_tonnes: undefined }));
                      }}
                      className="w-28 px-2.5 py-1.5 rounded-lg bg-[#F4F0E6] border border-[#0C1F17]/18 text-right font-mono text-xs text-[#0C1F17] tabular-nums focus:outline-none focus:border-[#2D5E0D]"
                    />
                    <span className="font-mono text-[11px] text-[#526B5D]">tonnes</span>
                  </div>
                </div>

                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.005"
                  value={pestToLogSlider(formData.pesticides_tonnes || PEST_BOUNDS.min)}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      pesticides_tonnes: logSliderToPest(Number(e.target.value)),
                    }))
                  }
                  aria-label="Pesticides applied logarithmic slider"
                  className="w-full h-1.5 rounded-full bg-[#0C1F17]/14 appearance-none cursor-pointer accent-[#2D5E0D]"
                />

                <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] font-mono text-[#5B7266]">
                  <span>
                    Log scale &middot; {PEST_BOUNDS.min}–{PEST_BOUNDS.max.toLocaleString()} t
                  </span>
                  <div className="flex items-center gap-1.5">
                    {[
                      { label: "100 t", val: 100 },
                      {
                        label: `Median (${PEST_BOUNDS.median.toLocaleString()})`,
                        val: PEST_BOUNDS.median,
                      },
                      { label: "15,000 t", val: 15000 },
                    ].map((p) => (
                      <button
                        key={p.label}
                        type="button"
                        onClick={() =>
                          setFormData((prev) => ({ ...prev, pesticides_tonnes: p.val }))
                        }
                        className="px-2 py-0.5 rounded-md border border-[#0C1F17]/12 hover:border-[#2D5E0D] hover:text-[#0C1F17] transition-colors cursor-pointer"
                      >
                        {p.label}
                      </button>
                    ))}
                  </div>
                </div>
                {fieldErrors.pesticides_tonnes && (
                  <p className="text-[11px] font-mono text-[#B84237]">
                    {fieldErrors.pesticides_tonnes}
                  </p>
                )}
              </div>

              {/* Mean Temperature */}
              <div className="space-y-2.5 pt-5 border-t border-[#0C1F17]/10">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label
                    htmlFor="temp-input"
                    className="text-xs font-mono uppercase tracking-[0.1em] text-[#355243] flex items-center gap-2"
                  >
                    <Thermometer className="w-4 h-4 text-[#B85432]" />
                    <span>Mean Temperature</span>
                  </label>
                  <div className="flex items-center gap-1.5">
                    <input
                      id="temp-input"
                      type="number"
                      min={TEMP_BOUNDS.min}
                      max={TEMP_BOUNDS.max}
                      step="0.1"
                      value={formData.avg_temp}
                      onChange={(e) => {
                        setFormData((prev) => ({
                          ...prev,
                          avg_temp: Number(e.target.value),
                        }));
                        setFieldErrors((err) => ({ ...err, avg_temp: undefined }));
                      }}
                      className="w-24 px-2.5 py-1.5 rounded-lg bg-[#F4F0E6] border border-[#0C1F17]/18 text-right font-mono text-xs text-[#0C1F17] tabular-nums focus:outline-none focus:border-[#2D5E0D]"
                    />
                    <span className="font-mono text-[11px] text-[#526B5D]">°C</span>
                  </div>
                </div>

                <input
                  type="range"
                  min={TEMP_BOUNDS.min}
                  max={TEMP_BOUNDS.max}
                  step="0.1"
                  value={Math.min(
                    TEMP_BOUNDS.max,
                    Math.max(TEMP_BOUNDS.min, formData.avg_temp || TEMP_BOUNDS.min)
                  )}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      avg_temp: Number(e.target.value),
                    }))
                  }
                  aria-label="Mean temperature slider"
                  className="w-full h-1.5 rounded-full bg-[#0C1F17]/14 appearance-none cursor-pointer accent-[#2D5E0D]"
                />

                <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] font-mono text-[#5B7266]">
                  <span>
                    Training range: {TEMP_BOUNDS.min}–{TEMP_BOUNDS.max} °C
                  </span>
                  <div className="flex items-center gap-1.5">
                    {[
                      { label: "Cool (12°C)", val: 12.0 },
                      { label: `Median (${TEMP_BOUNDS.median}°C)`, val: TEMP_BOUNDS.median },
                      { label: "Warm (28°C)", val: 28.0 },
                    ].map((p) => (
                      <button
                        key={p.label}
                        type="button"
                        onClick={() => setFormData((prev) => ({ ...prev, avg_temp: p.val }))}
                        className="px-2 py-0.5 rounded-md border border-[#0C1F17]/12 hover:border-[#2D5E0D] hover:text-[#0C1F17] transition-colors cursor-pointer"
                      >
                        {p.label}
                      </button>
                    ))}
                  </div>
                </div>
                {fieldErrors.avg_temp && (
                  <p className="text-[11px] font-mono text-[#B84237]">{fieldErrors.avg_temp}</p>
                )}
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full min-h-[44px] py-3.5 px-6 rounded-sm bg-[#050D09] hover:bg-[#193B2C] disabled:opacity-60 text-[#FCFBF7] font-mono text-xs uppercase tracking-[0.12em] font-semibold inline-flex items-center justify-center gap-2.5 transition-colors cursor-pointer focus-ring"
            >
              {loading ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin text-[#B6F25B]" />
                  <span>Computing Forecast...</span>
                </>
              ) : (
                <>
                  <TrendingUp className="w-4 h-4 text-[#B6F25B]" />
                  <span>Run Harvest Forecast</span>
                </>
              )}
            </button>
          </form>

          {/* RIGHT (6 Cols): Dark Forest Projection Console */}
          <div className="lg:col-span-6 space-y-5">
            {loading ? (
              <div
                className="rounded-xl p-8 bg-[#050D09] text-[#FCFBF7] border border-[#0C1F17] space-y-6"
                role="status"
                aria-live="polite"
              >
                <div className="flex items-center gap-3 pb-4 border-b border-[#FCFBF7]/12">
                  <BioVisionMark size={28} variant="dark" className="animate-pulse" />
                  <div className="space-y-0.5">
                    <div className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#B6F25B] font-semibold">
                      UN FAOSTAT Yield Regression
                    </div>
                    <p className="font-mono text-xs text-[#FCFBF7]">
                      Computing forecast for {formData.Item} ({formData.Area})...
                    </p>
                  </div>
                </div>
                <div className="h-4 w-32 rounded bg-[#FCFBF7]/10 animate-pulse" />
                <div className="h-16 w-2/3 rounded-lg bg-[#FCFBF7]/12 animate-pulse" />
                <div className="h-48 w-full rounded-lg bg-[#0B1B14] animate-pulse" />
              </div>
            ) : error ? (
              <div
                role="alert"
                className="rounded-xl p-8 text-center space-y-4 border border-[#C64B3E]/40 bg-[#FDF0EE]"
              >
                <div className="w-12 h-12 rounded-full bg-[#C64B3E]/12 text-[#C64B3E] flex items-center justify-center mx-auto">
                  <AlertCircle className="w-6 h-6" />
                </div>
                <h3 className="font-display text-2xl text-[#6F1E16]">Forecast Interrupted</h3>
                <p className="text-xs text-[#8D2B22] font-mono max-w-sm mx-auto leading-relaxed">
                  {error}
                </p>
                <button
                  type="button"
                  onClick={() => handleForecast()}
                  className="px-5 py-2.5 min-h-[44px] rounded-full bg-[#C64B3E] text-white font-mono text-xs uppercase tracking-wider cursor-pointer"
                >
                  Retry Forecast
                </button>
              </div>
            ) : forecast ? (
              <motion.div
                initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                className="rounded-xl p-6 sm:p-8 bg-[#050D09] text-[#FCFBF7] border border-[#0C1F17] space-y-7"
              >
                <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-[#FCFBF7]/12">
                  <div className="space-y-1">
                    <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#B6F25B] font-semibold">
                      {forecast.inputs.Area} &middot; {forecast.inputs.Item}
                    </span>
                    <h2 className="font-display font-light text-2xl sm:text-3xl text-[#FCFBF7]">
                      Projected Harvest Yield
                    </h2>
                  </div>

                  <div className="inline-flex items-center gap-1 p-1 rounded-full bg-[#0B1B14] border border-[#FCFBF7]/14">
                    <button
                      type="button"
                      onClick={() => setDisplayUnit("tonnes")}
                      className={`px-3 py-1 rounded-full text-[10px] font-mono transition-colors cursor-pointer ${
                        displayUnit === "tonnes"
                          ? "bg-[#B6F25B] text-[#050D09] font-semibold"
                          : "text-[#B1C2B6] hover:text-[#FCFBF7]"
                      }`}
                    >
                      t/ha
                    </button>
                    <button
                      type="button"
                      onClick={() => setDisplayUnit("hg")}
                      className={`px-3 py-1 rounded-full text-[10px] font-mono transition-colors cursor-pointer ${
                        displayUnit === "hg"
                          ? "bg-[#B6F25B] text-[#050D09] font-semibold"
                          : "text-[#B1C2B6] hover:text-[#FCFBF7]"
                      }`}
                    >
                      hg/ha
                    </button>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="font-display font-light text-5xl sm:text-6xl text-[#FCFBF7] tracking-tight tabular-nums">
                    {displayUnit === "tonnes" ? (
                      <CountUp
                        key="tonnes"
                        end={forecast.predicted_yield_tonnes_ha}
                        decimals={2}
                        suffix=" t/ha"
                        className="font-display"
                      />
                    ) : (
                      <CountUp
                        key="hg"
                        end={forecast.predicted_yield_hg_ha}
                        decimals={0}
                        suffix=" hg/ha"
                        className="font-display"
                      />
                    )}
                  </div>
                  <p className="font-mono text-xs text-[#B1C2B6]">
                    Equivalent:{" "}
                    <strong className="text-[#FCFBF7]">
                      {displayUnit === "tonnes"
                        ? `${forecast.predicted_yield_hg_ha.toLocaleString()} hg/ha`
                        : `${forecast.predicted_yield_tonnes_ha.toFixed(2)} t/ha`}
                    </strong>{" "}
                    &middot;{" "}
                    <span
                      className={`font-semibold ${
                        deltaPct >= 0 ? "text-[#B6F25B]" : "text-[#E9AE3D]"
                      }`}
                    >
                      {deltaPct >= 0 ? `+${deltaPct.toFixed(1)}%` : `${deltaPct.toFixed(1)}%`} vs
                      reference median
                    </span>
                  </p>
                </div>

                <div className="p-4 sm:p-5 rounded-lg bg-[#0B1B14] border border-[#FCFBF7]/10 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-[0.12em] text-[#B1C2B6]">
                    <span>Comparison vs. Reference Crop Median</span>
                    <span className="text-[#B6F25B]">{displayUnit}</span>
                  </div>

                  <div className="w-full h-44">
                    {mounted && (
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart
                          data={comparisonData}
                          layout="vertical"
                          margin={{ top: 4, right: 20, left: 10, bottom: 4 }}
                        >
                          <CartesianGrid stroke="rgba(252,251,247,0.08)" horizontal={false} />
                          <XAxis
                            type="number"
                            stroke="#8EA496"
                            fontSize={10}
                            fontFamily="var(--font-jetbrains-mono)"
                            tickFormatter={(v) =>
                              displayUnit === "hg" ? `${Math.round(v / 1000)}k` : `${v}`
                            }
                          />
                          <YAxis
                            type="category"
                            dataKey="label"
                            stroke="#FCFBF7"
                            fontSize={11}
                            width={82}
                            fontFamily="var(--font-jetbrains-mono)"
                          />
                          <Tooltip
                            cursor={{ fill: "rgba(252,251,247,0.05)" }}
                            content={({ active, payload }) => {
                              if (!active || !payload?.length) return null;
                              const d = payload[0]?.payload;
                              return (
                                <div className="px-3 py-2 rounded-lg bg-[#050D09] border border-[#B6F25B]/30 text-[#FCFBF7] font-mono text-xs shadow-lg">
                                  {d.label}:{" "}
                                  <span className="text-[#B6F25B] font-semibold">
                                    {Number(d.value).toLocaleString()} {displayUnit}
                                  </span>
                                </div>
                              );
                            }}
                          />
                          <Bar dataKey="value" radius={[0, 6, 6, 0]} barSize={28}>
                            {comparisonData.map((entry, idx) => (
                              <Cell
                                key={entry.label}
                                fill={idx === 0 ? "#B6F25B" : "rgba(252,251,247,0.28)"}
                              />
                            ))}
                          </Bar>
                        </BarChart>
                      </ResponsiveContainer>
                    )}
                  </div>
                </div>

                <div className="p-4 rounded-lg bg-[#0B1B14] border border-[#FCFBF7]/10 flex items-start gap-3 text-xs text-[#B1C2B6]">
                  <Info className="w-4 h-4 shrink-0 mt-0.5 text-[#B6F25B]" />
                  <p className="leading-relaxed">
                    <strong className="text-[#FCFBF7]">Model scope &amp; limitations:</strong>{" "}
                    Estimates derive from a Random Forest regressor trained on 31,621 historical
                    UN FAOSTAT records (1990–2013; test MAE{" "}
                    {modelMetrics?.test_mae
                      ? `${Math.round(modelMetrics.test_mae).toLocaleString()} hg/ha`
                      : "36,003 hg/ha"}
                    ). Country-level aggregates do not capture cultivar genetics, soil
                    micronutrients, irrigation methods, or acute field disease outbreaks.
                  </p>
                </div>

                <Link
                  href="/reports"
                  className="w-full py-3.5 px-4 min-h-[44px] rounded-sm bg-[#B6F25B] hover:bg-[#c8f77e] text-[#050D09] text-xs font-mono uppercase tracking-[0.12em] font-semibold flex items-center justify-center gap-2 transition-colors"
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>Combine in Agronomic Report</span>
                </Link>
              </motion.div>
            ) : (
              <div className="rounded-xl p-8 sm:p-10 bg-[#050D09] text-[#FCFBF7] border border-[#0C1F17] flex flex-col justify-between space-y-8 min-h-[400px]">
                <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.16em] text-[#8EA496]">
                  <span className="text-[#B6F25B]">Projection Console &middot; Standby</span>
                  <span>UN FAOSTAT</span>
                </div>

                <div className="my-auto text-center flex flex-col items-center space-y-4">
                  <div className="w-12 h-12 rounded-full border border-[#B6F25B]/35 bg-[#0B1B14] flex items-center justify-center text-[#B6F25B]">
                    <BarChart2 className="w-5 h-5" />
                  </div>
                  <div className="space-y-2 max-w-sm">
                    <h2 className="font-display text-2xl sm:text-3xl font-light text-[#FCFBF7]">
                      Ready to Forecast
                    </h2>
                    <p className="font-sans text-sm text-[#B1C2B6] leading-relaxed">
                      Configure a region, FAO crop, and agro-climatic inputs to generate a
                      harvest projection in tonnes/ha and hg/ha.
                    </p>
                  </div>
                </div>

                <div className="w-full grid grid-cols-1 sm:grid-cols-3 gap-3 pt-5 border-t border-[#FCFBF7]/12 font-mono text-left">
                  <div className="p-3 rounded-lg bg-[#0B1B14] border border-[#FCFBF7]/10 space-y-1 min-w-0">
                    <span className="text-[9px] text-[#8EA496] uppercase block">Estimator</span>
                    <span className="text-xs text-[#FCFBF7] font-semibold block truncate">
                      RandomForest
                    </span>
                  </div>
                  <div className="p-3 rounded-lg bg-[#0B1B14] border border-[#FCFBF7]/10 space-y-1 min-w-0">
                    <span className="text-[9px] text-[#8EA496] uppercase block">Test R²</span>
                    <span className="text-xs text-[#B6F25B] font-semibold block tabular-nums">
                      {modelMetrics?.test_r2 ? modelMetrics.test_r2.toFixed(4) : "0.9022"}
                    </span>
                  </div>
                  <div className="p-3 rounded-lg bg-[#0B1B14] border border-[#FCFBF7]/10 space-y-1 min-w-0">
                    <span className="text-[9px] text-[#8EA496] uppercase block">Training</span>
                    <span className="text-xs text-[#FCFBF7] font-semibold block tabular-nums">
                      31,621 rows
                    </span>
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
