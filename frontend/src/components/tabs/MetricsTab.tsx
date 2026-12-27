"use client";

import React, { useState, useEffect, useMemo } from "react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ReferenceLine,
  ScatterChart,
  Scatter,
  BarChart,
  Bar,
  Cell,
} from "recharts";
import {
  Cpu,
  TrendingUp,
  LineChart as LineChartIcon,
  Maximize2,
  AlertTriangle,
  Info,
} from "lucide-react";
import { API_BASE_URL } from "@/config/api";
import { WorkbenchHeader } from "@/components/workbench/WorkbenchHeader";
import { CountUp } from "@/components/ui/CountUp";
import { ConfusionMatrixDialog } from "@/components/metrics/ConfusionMatrixDialog";
import trainingCurvesData from "@/data/training_curves.json";
import yieldParityData from "@/data/yield_parity.json";
import featureImportanceData from "@/data/feature_importance.json";
import confusionPairsData from "@/data/confusion_pairs.json";
import classNames from "@/data/class_names.json";
import fallbackClassifierMetrics from "../../../public/reports/classifier_metrics.json";
import fallbackYieldMetrics from "../../../public/reports/yield_metrics.json";
import type { ClassifierMetrics, YieldMetrics } from "@/types";

const FORMATTED_CLASSES = (classNames as string[]).map((c) =>
  c.replace("___", " — ").replace(/_/g, " ")
);

export const MetricsTab: React.FC = () => {
  const [curveMetric, setCurveMetric] = useState<"accuracy" | "loss">("accuracy");
  const [logScale, setLogScale] = useState(false);
  const [matrixDialogOpen, setMatrixDialogOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  const [classifierMetrics, setClassifierMetrics] = useState<ClassifierMetrics>(
    fallbackClassifierMetrics
  );
  const [yieldMetrics, setYieldMetrics] = useState<YieldMetrics>(fallbackYieldMetrics);
  const [metricsSource, setMetricsSource] = useState<"bundled" | "live">("bundled");

  useEffect(() => {
    const raf = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(raf);
  }, []);

  useEffect(() => {
    let active = true;
    const fetchLiveMetrics = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/api/metrics`, { cache: "no-store" });
        if (!res.ok) return;
        const data = await res.json();
        if (!active) return;
        if (data.classifier?.test_accuracy !== undefined) {
          setClassifierMetrics(data.classifier);
          setMetricsSource("live");
        }
        if (data.yield?.test_r2 !== undefined) {
          setYieldMetrics(data.yield);
          setMetricsSource("live");
        }
      } catch {
        // Keep verified bundled JSON reports
      }
    };
    fetchLiveMetrics();
    return () => {
      active = false;
    };
  }, []);

  const filteredParityData = useMemo(
    () =>
      logScale
        ? yieldParityData.filter((pt) => pt.actual_t_ha > 0 && pt.pred_t_ha > 0)
        : yieldParityData,
    [logScale]
  );

  const testAccPct = (classifierMetrics.test_accuracy ?? 0.965639) * 100;
  const macroF1Pct = (classifierMetrics.macro_f1 ?? 0.968807) * 100;
  const testR2 = yieldMetrics.test_r2 ?? 0.902211;
  const testMaeHg = yieldMetrics.test_mae ?? 36003.12;
  const testRmseHg = yieldMetrics.test_rmse ?? 90174.33;
  const nTestImages = classifierMetrics.n_test_images ?? 4249;
  const nClasses = classifierMetrics.n_classes ?? 62;
  const nYieldRows = yieldMetrics.n_rows ?? 31621;
  const nYieldCrops = yieldMetrics.n_crops ?? 26;

  return (
    <div className="flex flex-col flex-1">
      {/* Deep Forest Editorial Header Band */}
      <WorkbenchHeader
        eyebrow="Stage 04 · Empirical Evaluation"
        title="Model Performance"
        titleAccent="& Metrics."
        description="Verified holdout evaluation metrics for both the EfficientNet-B0 foliar pathology classifier and the Random Forest UN FAOSTAT yield regressor."
        badge={
          <div className="inline-flex items-center gap-2.5 px-4 py-2 rounded-full bg-[#0B1B14] border border-[#F4F1E8]/14 font-mono text-[11px] text-[#B1C2B6]">
            <span
              className={`w-2 h-2 rounded-full ${
                metricsSource === "live" ? "bg-[#B6F25B]" : "bg-[#34D399]"
              }`}
            />
            <span>
              {metricsSource === "live"
                ? "Live API Telemetry"
                : "Verified Report Artifacts"}
            </span>
          </div>
        }
      />

      {/* Natural Cream Editorial Workspace */}
      <div className="flex-1 w-full bg-[#F4F0E6] bg-cream-grain text-[#0C1F17] py-10 sm:py-14 px-6 sm:px-10 lg:px-14">
        <div className="max-w-[1380px] mx-auto space-y-10">
          {/* Top 4 KPI Cards — Actual Verified Metrics Only */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 sm:gap-5">
            <div className="rounded-[20px] p-6 bg-[#FAF7F0] border border-[#0C1F17]/12 space-y-2.5 shadow-[0_10px_30px_-20px_rgba(12,31,23,0.22)]">
              <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.14em] text-[#526B5D]">
                <span>Top-1 Accuracy</span>
                <span className="text-[#2D5E0D] font-semibold">Vision</span>
              </div>
              <div className="font-display font-light text-4xl sm:text-5xl text-[#0C1F17] tabular-nums tracking-tight">
                <CountUp end={testAccPct} decimals={2} suffix="%" duration={1.1} />
              </div>
              <p className="font-mono text-[11px] text-[#526B5D]">
                {nTestImages.toLocaleString()} holdout test leaves
              </p>
            </div>

            <div className="rounded-[20px] p-6 bg-[#FAF7F0] border border-[#0C1F17]/12 space-y-2.5 shadow-[0_10px_30px_-20px_rgba(12,31,23,0.22)]">
              <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.14em] text-[#526B5D]">
                <span>Macro F1-Score</span>
                <span className="text-[#2D5E0D] font-semibold">Balanced</span>
              </div>
              <div className="font-display font-light text-4xl sm:text-5xl text-[#0C1F17] tabular-nums tracking-tight">
                <CountUp end={macroF1Pct} decimals={2} suffix="%" duration={1.1} />
              </div>
              <p className="font-mono text-[11px] text-[#526B5D]">
                Unweighted mean across {nClasses} classes
              </p>
            </div>

            <div className="rounded-[20px] p-6 bg-[#FAF7F0] border border-[#0C1F17]/12 space-y-2.5 shadow-[0_10px_30px_-20px_rgba(12,31,23,0.22)]">
              <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.14em] text-[#526B5D]">
                <span>Yield Regressor R²</span>
                <span className="text-[#2D5E0D] font-semibold">FAOSTAT</span>
              </div>
              <div className="font-display font-light text-4xl sm:text-5xl text-[#0C1F17] tabular-nums tracking-tight">
                <CountUp end={testR2} decimals={4} duration={1.1} />
              </div>
              <p className="font-mono text-[11px] text-[#526B5D]">
                {nYieldRows.toLocaleString()} rows &middot; {nYieldCrops} yield crops
              </p>
            </div>

            <div className="rounded-[20px] p-6 bg-[#0C1F17] text-[#F4F0E6] border border-[#0C1F17] space-y-2.5 shadow-[0_16px_36px_-20px_rgba(12,31,23,0.45)]">
              <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.14em] text-[#B1C2B6]">
                <span>Yield MAE / RMSE</span>
                <span className="text-[#B6F25B] font-semibold">Test Split</span>
              </div>
              <div className="font-display font-light text-3xl sm:text-4xl text-[#F4F1E8] tabular-nums tracking-tight">
                <CountUp end={Math.round(testMaeHg)} duration={1.1} />
                <span className="font-mono text-xs font-normal text-[#B1C2B6] ml-1.5">
                  hg/ha
                </span>
              </div>
              <p className="font-mono text-[11px] text-[#B1C2B6]">
                MAE {(testMaeHg / 10000).toFixed(2)} t/ha &middot; RMSE{" "}
                {(testRmseHg / 10000).toFixed(2)} t/ha
              </p>
            </div>
          </div>

          {/* Row 1: Training Curves & Yield Parity */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8">
            {/* Training Curves */}
            <div className="lg:col-span-7 rounded-[24px] p-6 sm:p-8 bg-[#FAF7F0] border border-[#0C1F17]/12 space-y-6 shadow-[0_14px_38px_-22px_rgba(12,31,23,0.22)]">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#0C1F17]/10">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-[#2D5E0D] font-semibold">
                    <LineChartIcon className="w-3.5 h-3.5" />
                    <span>EfficientNet-B0 Epoch Progression</span>
                  </div>
                  <h2 className="font-display font-light text-2xl text-[#0C1F17]">
                    Training &amp; Validation Trajectory
                  </h2>
                </div>

                <div className="inline-flex items-center gap-1 p-1 rounded-full bg-[#EAE4D6] border border-[#0C1F17]/10 text-[11px] font-mono self-start">
                  <button
                    type="button"
                    onClick={() => setCurveMetric("accuracy")}
                    className={`px-3 py-1 rounded-full cursor-pointer transition-colors ${
                      curveMetric === "accuracy"
                        ? "bg-[#0C1F17] text-[#F4F0E6] font-semibold"
                        : "text-[#415A4E] hover:text-[#0C1F17]"
                    }`}
                  >
                    Accuracy
                  </button>
                  <button
                    type="button"
                    onClick={() => setCurveMetric("loss")}
                    className={`px-3 py-1 rounded-full cursor-pointer transition-colors ${
                      curveMetric === "loss"
                        ? "bg-[#0C1F17] text-[#F4F0E6] font-semibold"
                        : "text-[#415A4E] hover:text-[#0C1F17]"
                    }`}
                  >
                    Loss
                  </button>
                </div>
              </div>

              <div className="w-full h-72">
                {mounted && (
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart
                      data={trainingCurvesData.epochs}
                      margin={{ top: 10, right: 12, left: -16, bottom: 4 }}
                    >
                      <CartesianGrid stroke="rgba(12, 31, 23, 0.08)" strokeDasharray="3 3" />
                      <XAxis
                        dataKey="epoch"
                        stroke="#526B5D"
                        fontSize={11}
                        tickLine={false}
                        fontFamily="var(--font-jetbrains-mono)"
                      />
                      <YAxis
                        stroke="#526B5D"
                        fontSize={11}
                        tickLine={false}
                        fontFamily="var(--font-jetbrains-mono)"
                        domain={curveMetric === "accuracy" ? [0.6, 1.0] : [0, 1.6]}
                        tickFormatter={(v) =>
                          curveMetric === "accuracy" ? `${Math.round(v * 100)}%` : `${v}`
                        }
                      />
                      <Tooltip
                        content={({ active, payload, label }) => {
                          if (!active || !payload?.length) return null;
                          const fmt = (val: unknown) =>
                            curveMetric === "accuracy"
                              ? `${(Number(val) * 100).toFixed(1)}%`
                              : Number(val).toFixed(3);
                          return (
                            <div className="p-3 rounded-xl bg-[#0C1F17] text-[#F4F0E6] shadow-xl text-xs font-mono space-y-1">
                              <div className="text-[#F4F1E8] font-semibold border-b border-[#F4F1E8]/15 pb-1">
                                Epoch {label}
                                {label === trainingCurvesData.fine_tuning_epoch
                                  ? " · Fine-Tuning Start"
                                  : ""}
                              </div>
                              <div className="flex items-center justify-between gap-4 text-[#B6F25B]">
                                <span>Train:</span>
                                <span>{fmt(payload[0]?.value)}</span>
                              </div>
                              <div className="flex items-center justify-between gap-4 text-[#6EE7B7]">
                                <span>Val:</span>
                                <span>{fmt(payload[1]?.value)}</span>
                              </div>
                            </div>
                          );
                        }}
                      />
                      <ReferenceLine
                        x={trainingCurvesData.fine_tuning_epoch}
                        stroke="#B98220"
                        strokeDasharray="4 4"
                        label={{
                          value: "Fine-Tuning (Ep 10)",
                          position: "insideTopLeft",
                          fill: "#8A5608",
                          fontSize: 10,
                          fontFamily: "var(--font-jetbrains-mono)",
                        }}
                      />
                      <Line
                        type="monotone"
                        dataKey={curveMetric === "accuracy" ? "train_accuracy" : "train_loss"}
                        name="Training"
                        stroke="#2D5E0D"
                        strokeWidth={2.2}
                        dot={false}
                        activeDot={{ r: 4, fill: "#2D5E0D" }}
                      />
                      <Line
                        type="monotone"
                        dataKey={curveMetric === "accuracy" ? "val_accuracy" : "val_loss"}
                        name="Validation"
                        stroke="#0D9488"
                        strokeWidth={2.2}
                        dot={false}
                        activeDot={{ r: 4, fill: "#0D9488" }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-[#526B5D]">
                <div className="flex items-center gap-4">
                  <span className="flex items-center gap-1.5 text-[#2D5E0D] font-medium">
                    <span className="w-3 h-[2px] bg-[#2D5E0D]" /> Training
                  </span>
                  <span className="flex items-center gap-1.5 text-[#0D9488] font-medium">
                    <span className="w-3 h-[2px] bg-[#0D9488]" /> Validation
                  </span>
                </div>
                <span className="text-[#8A5608]">Epoch 10: Top layers unfrozen</span>
              </div>
            </div>

            {/* Yield Parity Scatter Plot */}
            <div className="lg:col-span-5 rounded-[24px] p-6 sm:p-8 bg-[#FAF7F0] border border-[#0C1F17]/12 space-y-6 shadow-[0_14px_38px_-22px_rgba(12,31,23,0.22)]">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#0C1F17]/10">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-[#2D5E0D] font-semibold">
                    <TrendingUp className="w-3.5 h-3.5" />
                    <span>Yield Regressor Parity</span>
                  </div>
                  <h2 className="font-display font-light text-2xl text-[#0C1F17]">
                    Actual vs. Predicted
                  </h2>
                </div>

                <button
                  type="button"
                  aria-pressed={logScale}
                  onClick={() => setLogScale((prev) => !prev)}
                  className={`px-3 py-1 rounded-full font-mono text-[10px] uppercase tracking-wider border transition-colors cursor-pointer ${
                    logScale
                      ? "bg-[#0C1F17] text-[#F4F0E6] border-[#0C1F17] font-semibold"
                      : "border-[#0C1F17]/18 text-[#415A4E] hover:border-[#2D5E0D] hover:text-[#0C1F17]"
                  }`}
                >
                  {logScale ? "Log Scale On" : "Log Scale"}
                </button>
              </div>

              <div className="w-full h-72">
                {mounted && (
                  <ResponsiveContainer width="100%" height="100%">
                    <ScatterChart margin={{ top: 10, right: 12, left: -12, bottom: 4 }}>
                      <CartesianGrid stroke="rgba(12, 31, 23, 0.08)" strokeDasharray="3 3" />
                      <XAxis
                        type="number"
                        dataKey="actual_t_ha"
                        name="Actual Yield"
                        scale={logScale ? "log" : "auto"}
                        domain={logScale ? [1, "auto"] : [0, "auto"]}
                        stroke="#526B5D"
                        fontSize={10}
                        fontFamily="var(--font-jetbrains-mono)"
                        unit=" t"
                      />
                      <YAxis
                        type="number"
                        dataKey="pred_t_ha"
                        name="Predicted Yield"
                        scale={logScale ? "log" : "auto"}
                        domain={logScale ? [1, "auto"] : [0, "auto"]}
                        stroke="#526B5D"
                        fontSize={10}
                        fontFamily="var(--font-jetbrains-mono)"
                        unit=" t"
                      />
                      <Tooltip
                        cursor={{ strokeDasharray: "3 3" }}
                        content={({ active, payload }) => {
                          if (!active || !payload?.length) return null;
                          const pt = payload[0]?.payload;
                          return (
                            <div className="p-3 rounded-xl bg-[#0C1F17] text-[#F4F0E6] shadow-xl text-xs font-mono space-y-1">
                              <div className="font-semibold border-b border-[#F4F1E8]/15 pb-1">
                                {pt.crop}
                              </div>
                              <div>
                                Actual: <span>{pt.actual_t_ha} t/ha</span>
                              </div>
                              <div>
                                Predicted:{" "}
                                <span className="text-[#B6F25B] font-semibold">
                                  {pt.pred_t_ha} t/ha
                                </span>
                              </div>
                            </div>
                          );
                        }}
                      />
                      <ReferenceLine
                        segment={[
                          { x: logScale ? 1 : 0, y: logScale ? 1 : 0 },
                          { x: 50, y: 50 },
                        ]}
                        stroke="#B98220"
                        strokeDasharray="4 4"
                        strokeWidth={1.5}
                      />
                      <Scatter
                        name="Holdout Sample"
                        data={filteredParityData}
                        fill="#2D5E0D"
                        fillOpacity={0.8}
                      />
                    </ScatterChart>
                  </ResponsiveContainer>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-[#526B5D]">
                <span className="text-[#8A5608]">Dashed line: 1:1 perfect fit</span>
                <span className="tabular-nums text-[#0C1F17] font-semibold">
                  R² = {testR2.toFixed(4)}
                </span>
              </div>
            </div>
          </div>

          {/* Row 2: Feature Importance & Top Confused Class Pairs */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-start">
            {/* Feature Importance */}
            <div className="lg:col-span-6 rounded-[24px] p-6 sm:p-8 bg-[#FAF7F0] border border-[#0C1F17]/12 space-y-6 shadow-[0_14px_38px_-22px_rgba(12,31,23,0.22)]">
              <div className="space-y-1 pb-4 border-b border-[#0C1F17]/10">
                <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-[#2D5E0D] font-semibold">
                  <Cpu className="w-3.5 h-3.5" />
                  <span>Random Forest Feature Importance</span>
                </div>
                <h2 className="font-display font-light text-2xl text-[#0C1F17]">
                  Yield Variance Drivers
                </h2>
              </div>

              <div className="w-full h-64">
                {mounted && (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      layout="vertical"
                      data={featureImportanceData}
                      margin={{ top: 4, right: 24, left: 8, bottom: 4 }}
                    >
                      <CartesianGrid stroke="rgba(12, 31, 23, 0.08)" horizontal={false} />
                      <XAxis
                        type="number"
                        stroke="#526B5D"
                        fontSize={10}
                        fontFamily="var(--font-jetbrains-mono)"
                        domain={[0, 0.55]}
                        tickFormatter={(v) => `${Math.round(v * 100)}%`}
                      />
                      <YAxis
                        type="category"
                        dataKey="feature"
                        stroke="#0C1F17"
                        fontSize={10}
                        fontFamily="var(--font-jetbrains-mono)"
                        width={168}
                        tickMargin={10}
                      />
                      <Tooltip
                        cursor={{ fill: "rgba(12, 31, 23, 0.05)" }}
                        content={({ active, payload }) => {
                          if (!active || !payload?.length) return null;
                          const d = payload[0]?.payload;
                          return (
                            <div className="p-3 rounded-xl bg-[#0C1F17] text-[#F4F0E6] shadow-xl text-xs font-mono space-y-1 max-w-xs">
                              <div className="font-semibold">{d.feature}</div>
                              <div className="text-[#B6F25B]">Importance: {d.percentage}</div>
                              <p className="text-[11px] text-[#B1C2B6] font-sans leading-relaxed">
                                {d.description}
                              </p>
                            </div>
                          );
                        }}
                      />
                      <Bar dataKey="importance" radius={[0, 6, 6, 0]}>
                        {featureImportanceData.map((_, index) => (
                          <Cell
                            key={`cell-${index}`}
                            fill={
                              index === 0
                                ? "#2D5E0D"
                                : index === 1
                                ? "#4D8B12"
                                : "rgba(12, 31, 23, 0.35)"
                            }
                          />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </div>

              <p className="text-xs text-[#4B6356] font-sans leading-relaxed">
                Crop species ({featureImportanceData[0]?.percentage}) and geographic region (
                {featureImportanceData[1]?.percentage}) account for the majority of modeled yield
                variance, ahead of pesticide volume, annual rainfall, and mean temperature.
              </p>
            </div>

            {/* Confusion Matrix Analysis */}
            <div className="lg:col-span-6 rounded-[24px] p-6 sm:p-8 bg-[#FAF7F0] border border-[#0C1F17]/12 space-y-6 shadow-[0_14px_38px_-22px_rgba(12,31,23,0.22)]">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#0C1F17]/10">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-[#A24034] font-semibold">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    <span>Error Distribution</span>
                  </div>
                  <h2 className="font-display font-light text-2xl text-[#0C1F17]">
                    Top 5 Confused Class Pairs
                  </h2>
                </div>

                <button
                  type="button"
                  onClick={() => setMatrixDialogOpen(true)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-[#0C1F17]/18 bg-[#F4F0E6] hover:border-[#2D5E0D] text-xs font-mono text-[#0C1F17] transition-colors cursor-pointer focus-ring"
                >
                  <Maximize2 className="w-3.5 h-3.5 text-[#2D5E0D]" />
                  <span>62&times;62 Matrix</span>
                </button>
              </div>

              <div className="space-y-2.5">
                {confusionPairsData.top_confused_pairs.map((pair) => (
                  <div
                    key={pair.rank}
                    className="p-3.5 rounded-xl bg-[#EAE4D6]/65 border border-[#0C1F17]/10 space-y-1 text-xs"
                  >
                    <div className="flex items-start justify-between gap-3 font-mono">
                      <span className="min-w-0 flex-1 text-[#0C1F17] font-semibold leading-snug">
                        {pair.true_class} &rarr; {pair.predicted_class}
                      </span>
                      <span className="shrink-0 whitespace-nowrap text-[#A24034] font-semibold tabular-nums">
                        {pair.error_count} errors ({pair.rate})
                      </span>
                    </div>
                    <p className="text-[11px] text-[#4B6356] font-sans leading-relaxed">
                      {pair.reason}
                    </p>
                  </div>
                ))}
              </div>

              <div className="p-3.5 rounded-xl bg-[#0C1F17] text-[#F4F0E6] flex items-center justify-between text-[11px] font-mono">
                <span className="text-[#B1C2B6]">
                  Aggregate {nClasses}-Class Holdout Accuracy
                </span>
                <span className="text-[#B6F25B] font-semibold tabular-nums">
                  {testAccPct.toFixed(2)}%
                </span>
              </div>
            </div>
          </div>

          {/* Provenance Note */}
          <div className="p-4 rounded-2xl bg-[#EAE4D6]/85 border border-[#0C1F17]/10 flex items-start gap-3 text-xs text-[#355243]">
            <Info className="w-4 h-4 shrink-0 mt-0.5 text-[#2D5E0D]" />
            <p className="leading-relaxed">
              Summary KPI cards hydrate live from{" "}
              <code className="font-mono text-[#0C1F17]">/api/metrics</code> when the backend
              is reachable, falling back to the repository&apos;s verified{" "}
              <code className="font-mono text-[#0C1F17]">classifier_metrics.json</code> and{" "}
              <code className="font-mono text-[#0C1F17]">yield_metrics.json</code> artifacts.
              Precision and recall per class are not reported separately in those JSON files.
            </p>
          </div>
        </div>
      </div>

      <ConfusionMatrixDialog
        isOpen={matrixDialogOpen}
        onClose={() => setMatrixDialogOpen(false)}
        classes={FORMATTED_CLASSES}
      />
    </div>
  );
};
