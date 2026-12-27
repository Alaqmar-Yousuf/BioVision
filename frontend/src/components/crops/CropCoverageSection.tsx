"use client";

import React, { useState, useMemo, useEffect, useCallback } from "react";
import Image from "next/image";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import { Search, X, ArrowUpRight, Sprout } from "lucide-react";
import { CROPS_CATALOG, type DetailedCropInfo } from "@/data/crops_catalog";
import { getCropPhoto } from "@/data/crop_images";
import { MaskLine } from "@/components/motion/MaskLine";
import { CropDetailDialog } from "./CropDetailDialog";

type StatusFilter = "all" | "active" | "roadmap";
type CategoryFilter = "All" | "Fruit" | "Vegetable" | "Grain";

const STATUS_COUNTS = {
  all: CROPS_CATALOG.length,
  active: CROPS_CATALOG.filter((c) => c.status === "active").length,
  upcoming: CROPS_CATALOG.filter((c) => c.status === "roadmap").length,
  faoYield: CROPS_CATALOG.filter((c) => Boolean(c.faoItem)).length,
  visionOnly: CROPS_CATALOG.filter((c) => c.status === "active" && !c.faoItem).length,
  sharedDualModel: CROPS_CATALOG.filter((c) => c.status === "active" && Boolean(c.faoItem)).length,
};

const TOTAL_VISION_CLASSES = CROPS_CATALOG.reduce(
  (sum, c) => sum + (c.classesCount ?? 0),
  0
);

/**
 * Extracts the host plant binomial strictly from healthy reference entries
 * prefixed with "Asymptomatic " so pathogen names are never shown as crop names.
 */
function getBotanicalName(crop: DetailedCropInfo): string | null {
  const healthy = crop.diseaseList.find(
    (d) => d.type === "Healthy" && d.scientific.startsWith("Asymptomatic ")
  );
  if (!healthy) return null;
  const name = healthy.scientific.replace(/^Asymptomatic\s+/, "").trim();
  return name.length > 0 ? name : null;
}

const VALID_CATEGORIES: Record<string, CategoryFilter> = {
  all: "All",
  fruit: "Fruit",
  vegetable: "Vegetable",
  grain: "Grain",
};

function parseStatusParam(val: string | null): StatusFilter {
  if (val === "active" || val === "roadmap") return val;
  return "all";
}

function parseCategoryParam(val: string | null): CategoryFilter {
  if (!val) return "All";
  return VALID_CATEGORIES[val.toLowerCase()] ?? "All";
}

export const CropCoverageSection: React.FC = () => {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const prefersReducedMotion = useReducedMotion();

  const statusFilter = parseStatusParam(searchParams.get("status"));
  const categoryFilter = parseCategoryParam(searchParams.get("category"));
  const urlQuery = searchParams.get("q") ?? "";

  const [prevUrlQuery, setPrevUrlQuery] = useState(urlQuery);
  const [search, setSearch] = useState(urlQuery);
  if (urlQuery !== prevUrlQuery) {
    setPrevUrlQuery(urlQuery);
    setSearch(urlQuery);
  }

  const [selectedCrop, setSelectedCrop] = useState<DetailedCropInfo | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);

  const buildFilterUrl = useCallback(
    (nextStatus: StatusFilter, nextCategory: CategoryFilter, nextQuery: string) => {
      const params = new URLSearchParams();
      if (nextStatus !== "all") params.set("status", nextStatus);
      if (nextCategory !== "All") params.set("category", nextCategory.toLowerCase());
      const trimmed = nextQuery.trim();
      if (trimmed) params.set("q", trimmed);
      const qs = params.toString();
      return qs ? `${pathname}?${qs}` : pathname;
    },
    [pathname]
  );

  // Debounced URL replace for search typing so keystrokes don't create history entries
  useEffect(() => {
    if (search.trim() === urlQuery.trim()) return;
    const timer = setTimeout(() => {
      router.replace(buildFilterUrl(statusFilter, categoryFilter, search), { scroll: false });
    }, 250);
    return () => clearTimeout(timer);
  }, [search, urlQuery, statusFilter, categoryFilter, router, buildFilterUrl]);

  const handleStatusChange = (nextStatus: StatusFilter) => {
    router.push(buildFilterUrl(nextStatus, categoryFilter, search), { scroll: false });
  };

  const handleCategoryChange = (nextCategory: CategoryFilter) => {
    router.push(buildFilterUrl(statusFilter, nextCategory, search), { scroll: false });
  };

  const clearSearch = () => {
    setSearch("");
    router.replace(buildFilterUrl(statusFilter, categoryFilter, ""), { scroll: false });
  };

  const filteredCrops = useMemo(() => {
    const query = search.trim().toLowerCase();
    return CROPS_CATALOG.filter((crop) => {
      const matchesStatus = statusFilter === "all" || crop.status === statusFilter;
      const matchesCategory =
        categoryFilter === "All" ||
        crop.category.toLowerCase() === categoryFilter.toLowerCase();
      if (!query) return matchesStatus && matchesCategory;

      const botanical = getBotanicalName(crop)?.toLowerCase() ?? "";
      const matchesQuery =
        crop.name.toLowerCase().includes(query) ||
        crop.category.toLowerCase().includes(query) ||
        botanical.includes(query) ||
        crop.diseaseList.some((d) => d.name.toLowerCase().includes(query));

      return matchesStatus && matchesCategory && matchesQuery;
    });
  }, [statusFilter, categoryFilter, search]);

  const hasActiveFilters =
    statusFilter !== "all" || categoryFilter !== "All" || search.trim().length > 0;

  const resetFilters = () => {
    setSearch("");
    router.push(pathname, { scroll: false });
  };

  const handleCardClick = (crop: DetailedCropInfo) => {
    setSelectedCrop(crop);
    setDialogOpen(true);
  };

  return (
    <section
      id="crop-coverage"
      aria-labelledby="agricultural-index-heading"
      className="relative w-full flex flex-col flex-1"
    >
      {/* ================= DEEP FOREST EDITORIAL HEADER BAND ================= */}
      <header className="relative w-full bg-[#07120D] text-[#F4F1E8] overflow-hidden border-b border-[#F4F1E8]/10 pt-8 sm:pt-10 pb-12 sm:pb-14 px-6 sm:px-10 lg:px-14">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-36 right-0 w-[560px] h-[400px] rounded-full bg-[radial-gradient(circle,rgba(32,76,52,0.4)_0%,rgba(7,18,13,0)_70%)] blur-3xl"
        />

        <div className="relative z-10 max-w-[1400px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-end">
          <div className="lg:col-span-7 space-y-4">
            <div className="flex items-center gap-3">
              <span className="w-8 h-[1px] bg-[#B6F25B]" aria-hidden="true" />
              <span className="font-mono text-[11px] uppercase tracking-[0.24em] text-[#B6F25B]">
                The Agricultural Index
              </span>
            </div>

            <h1
              id="agricultural-index-heading"
              className="font-display font-light text-[clamp(2.5rem,5vw,4.35rem)] leading-[1.02] tracking-[-0.025em] text-[#F4F1E8]"
            >
              <MaskLine>Intelligence Across</MaskLine>
              <br />
              <MaskLine className="italic text-[#B6F25B]">Every Crop.</MaskLine>
            </h1>

            <p className="font-sans text-[15px] sm:text-base text-[#B1C2B6] max-w-[40rem] leading-[1.68]">
              BioVision tracks two distinct agricultural models across{" "}
              {STATUS_COUNTS.all} cataloged species: foliar disease detection covers{" "}
              {STATUS_COUNTS.active} active crops ({TOTAL_VISION_CLASSES} classes), while
              UN FAOSTAT harvest forecasting covers {STATUS_COUNTS.faoYield} crops —
              including {STATUS_COUNTS.upcoming} species with vision detection coming soon.
            </p>
          </div>

          {/* Clean Statistics Matrix — Clearly Separating Vision vs FAO Yield */}
          <div className="lg:col-span-5">
            <div className="grid grid-cols-3 border-y lg:border border-[#F4F1E8]/14 lg:rounded-2xl bg-[#0B1B14]/85 divide-x divide-[#F4F1E8]/12">
              <div className="py-5 px-4 sm:px-5 space-y-1.5">
                <div className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#B6F25B]" aria-hidden="true" />
                  <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#B6F25B]">
                    Active
                  </span>
                </div>
                <div className="font-display text-3xl sm:text-4xl font-light text-[#F4F1E8] tabular-nums leading-none">
                  {STATUS_COUNTS.active}
                </div>
                <div className="font-mono text-[10px] text-[#8EA496] leading-snug">
                  Disease Vision
                  <span className="hidden sm:inline"> &middot; {TOTAL_VISION_CLASSES} cls</span>
                </div>
              </div>

              <div className="py-5 px-4 sm:px-5 space-y-1.5">
                <div className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#E9AE3D]" aria-hidden="true" />
                  <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#E9AE3D]">
                    Upcoming
                  </span>
                </div>
                <div className="font-display text-3xl sm:text-4xl font-light text-[#F4F1E8] tabular-nums leading-none">
                  {String(STATUS_COUNTS.upcoming).padStart(2, "0")}
                </div>
                <div className="font-mono text-[10px] text-[#8EA496] leading-snug">
                  Coming Soon
                  <span className="hidden sm:inline"> (Vision)</span>
                </div>
              </div>

              <div className="py-5 px-4 sm:px-5 space-y-1.5">
                <div className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#34D399]" aria-hidden="true" />
                  <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#34D399]">
                    Yield
                  </span>
                </div>
                <div className="font-display text-3xl sm:text-4xl font-light text-[#F4F1E8] tabular-nums leading-none">
                  {STATUS_COUNTS.faoYield}
                </div>
                <div className="font-mono text-[10px] text-[#8EA496] leading-snug">
                  FAO Forecast
                  <span className="hidden sm:inline">
                    {" "}
                    &middot; {STATUS_COUNTS.sharedDualModel}+{STATUS_COUNTS.upcoming}
                  </span>
                </div>
              </div>
            </div>

            <p className="mt-2.5 font-mono text-[10px] text-[#8EA496] tracking-wide lg:text-right">
              {STATUS_COUNTS.sharedDualModel} dual-model &middot; {STATUS_COUNTS.visionOnly}{" "}
              vision-only (Soybean) &middot; {STATUS_COUNTS.upcoming} yield-only
            </p>
          </div>
        </div>
      </header>

      {/* ================= NATURAL CREAM PHOTOGRAPHIC DIRECTORY ================= */}
      <div className="flex-1 w-full py-10 sm:py-14 px-6 sm:px-10 lg:px-14 bg-[#F4F0E6] bg-cream-grain text-[#0C1F17]">
        <div className="relative z-10 max-w-[1400px] mx-auto space-y-10">
          {/* ================= SEARCH & FILTER TOOLBAR ================= */}
          <div className="flex flex-col gap-3 sm:gap-5 pb-4 sm:pb-6 border-b border-[#0C1F17]/12">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 sm:gap-4">
            {/* Status Segmented Tabs + Category Chips */}
            <div className="flex flex-wrap items-center gap-3">
              {/* Status Filter */}
              <div
                role="group"
                aria-label="Filter crops by disease detection status"
                className="inline-flex flex-wrap items-center gap-1 p-1 rounded-full bg-[#EAE4D6] border border-[#0C1F17]/10"
              >
                {(
                  [
                    { id: "all", label: "All", count: STATUS_COUNTS.all },
                    { id: "active", label: "Active", count: STATUS_COUNTS.active },
                    { id: "roadmap", label: "Coming Soon", count: STATUS_COUNTS.upcoming },
                  ] as const
                ).map((tab) => {
                  const isActive = statusFilter === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      aria-pressed={isActive}
                      onClick={() => handleStatusChange(tab.id)}
                      className={`relative px-3.5 py-1.5 rounded-full font-mono text-[11px] uppercase tracking-[0.06em] transition-colors cursor-pointer whitespace-nowrap ${
                        isActive
                          ? "text-[#F4F0E6] font-semibold"
                          : "text-[#3B5548] hover:text-[#0C1F17]"
                      }`}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="cropStatusTab"
                          transition={{
                            type: "spring",
                            stiffness: 420,
                            damping: 34,
                            duration: prefersReducedMotion ? 0 : undefined,
                          }}
                          className="absolute inset-0 rounded-full bg-[#0C1F17]"
                        />
                      )}
                      <span className="relative z-10 inline-flex items-center gap-1.5">
                        {tab.id === "active" && (
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              isActive ? "bg-[#B6F25B]" : "bg-[#4D8B12]"
                            }`}
                          />
                        )}
                        {tab.id === "roadmap" && (
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              isActive ? "bg-[#E9AE3D]" : "bg-[#B98220]"
                            }`}
                          />
                        )}
                        <span>{tab.label}</span>
                        <span
                          className={`text-[10px] tabular-nums ${
                            isActive ? "text-[#F4F0E6]/70" : "text-[#5B7266]"
                          }`}
                        >
                          {tab.count}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>

              <span
                aria-hidden="true"
                className="hidden sm:inline-block w-[1px] h-5 bg-[#0C1F17]/14"
              />

              {/* Category Filter */}
              <div
                role="group"
                aria-label="Filter crops by botanical category"
                className="flex flex-wrap items-center gap-1.5"
              >
                {(["All", "Fruit", "Vegetable", "Grain"] as const).map((cat) => {
                  const isActive = categoryFilter === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      aria-pressed={isActive}
                      onClick={() => handleCategoryChange(cat)}
                      className={`px-3.5 py-1.5 rounded-full font-mono text-[11px] transition-colors cursor-pointer border ${
                        isActive
                          ? "bg-[#B6F25B] text-[#0C1F17] border-[#4D8B12]/35 font-semibold"
                          : "bg-transparent text-[#415A4E] border-[#0C1F17]/14 hover:border-[#0C1F17]/35 hover:text-[#0C1F17]"
                      }`}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Search Input */}
            <div className="relative w-full lg:w-72 shrink-0">
              <Search className="w-4 h-4 text-[#526B5D] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search crop, species, disease..."
                aria-label="Search crops by name, scientific name, or disease"
                className="w-full pl-11 pr-9 py-2.5 rounded-full bg-[#FAF7F0] border border-[#0C1F17]/15 text-sm text-[#0C1F17] placeholder-[#6B8074] font-sans focus:outline-none focus:border-[#274F39] focus:ring-2 focus:ring-[#B6F25B]/50 transition-colors"
              />
              {search && (
                <button
                  type="button"
                  onClick={clearSearch}
                  aria-label="Clear search query"
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-full text-[#526B5D] hover:text-[#0C1F17] hover:bg-[#0C1F17]/5 transition-colors cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Live Results Summary Row */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-[#4B6356]">
            <div>
              Showing{" "}
              <span className="text-[#0C1F17] font-semibold tabular-nums">
                {filteredCrops.length}
              </span>{" "}
              of {CROPS_CATALOG.length} crops
              {statusFilter !== "all" && (
                <span>
                  {" "}
                  &middot; {statusFilter === "active" ? "Active vision" : "Coming soon"}
                </span>
              )}
              {categoryFilter !== "All" && <span> &middot; {categoryFilter}</span>}
              {search.trim() && <span> &middot; &ldquo;{search.trim()}&rdquo;</span>}
            </div>

            <div className="flex items-center gap-4">
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="text-[11px] uppercase tracking-[0.1em] text-[#2B533C] underline underline-offset-4 hover:text-[#0C1F17] cursor-pointer"
                >
                  Reset filters
                </button>
              )}
              <span className="hidden md:inline text-[#6A8074]">
                Select any card to inspect taxonomy &amp; model coverage
              </span>
            </div>
          </div>
        </div>

        {/* ================= EDITORIAL PHOTOGRAPHIC GALLERY ================= */}
        {filteredCrops.length > 0 ? (
          <motion.div
            layout={!prefersReducedMotion}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 sm:gap-6"
          >
            <AnimatePresence mode="popLayout">
              {filteredCrops.map((crop, index) => {
                const isUpcoming = crop.status === "roadmap";
                const photoUrl = getCropPhoto(crop.name);
                const botanicalName = getBotanicalName(crop);
                const hasYieldForecast = Boolean(crop.faoItem);
                const classesCount = crop.classesCount ?? 0;

                return (
                  <motion.button
                    key={crop.name}
                    type="button"
                    layout={!prefersReducedMotion}
                    initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
                    whileInView={prefersReducedMotion ? undefined : { opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.12 }}
                    exit={prefersReducedMotion ? undefined : { opacity: 0, scale: 0.96 }}
                    transition={{
                      duration: prefersReducedMotion ? 0 : 0.45,
                      delay: prefersReducedMotion ? 0 : Math.min((index % 4) * 0.05, 0.15),
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    onClick={() => handleCardClick(crop)}
                    aria-label={`Inspect ${crop.name} — ${
                      isUpcoming ? "Vision Coming Soon" : `${classesCount} disease detection classes`
                    }${hasYieldForecast ? ", FAO yield forecast active" : ", vision model only"}`}
                    className={`group relative aspect-[4/5] w-full rounded-[22px] overflow-hidden text-left cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0C1F17] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F4F0E6] transition-shadow duration-500 ${
                      isUpcoming
                        ? "bg-[#1A241E] shadow-[0_10px_28px_-18px_rgba(12,31,23,0.35)] hover:shadow-[0_24px_48px_-20px_rgba(12,31,23,0.45)]"
                        : "bg-[#0C1F17] shadow-[0_14px_34px_-18px_rgba(12,31,23,0.42)] hover:shadow-[0_28px_56px_-22px_rgba(12,31,23,0.58)]"
                    }`}
                  >
                    {/* Full-bleed crop photograph */}
                    <Image
                      src={photoUrl}
                      alt={`${crop.name} photograph`}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, (max-width: 1280px) 33vw, 25vw"
                      className={`object-cover object-center transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.06] ${
                        isUpcoming
                          ? "saturate-[0.72] contrast-[0.98] group-hover:saturate-100 transition-all"
                          : ""
                      }`}
                    />

                    {/* Soft editorial gradient scrims for crisp legibility */}
                    <div
                      aria-hidden="true"
                      className={`absolute inset-0 pointer-events-none transition-opacity duration-500 ${
                        isUpcoming
                          ? "bg-[linear-gradient(180deg,rgba(15,24,19,0.52)_0%,rgba(15,24,19,0.08)_38%,rgba(15,24,19,0.86)_100%)]"
                          : "bg-[linear-gradient(180deg,rgba(7,18,13,0.48)_0%,rgba(7,18,13,0.05)_38%,rgba(7,18,13,0.88)_100%)]"
                      }`}
                    />

                    {/* Top Row: Index + Category | Status Pill */}
                    <div className="absolute top-4 inset-x-4 flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2 text-[#F4F1E8]/90">
                        <span className="font-mono text-[11px] tabular-nums tracking-[0.06em] opacity-80">
                          {String(index + 1).padStart(2, "0")}
                        </span>
                        <span
                          aria-hidden="true"
                          className="w-3 h-[1px] bg-[#F4F1E8]/45"
                        />
                        <span className="font-mono text-[10px] uppercase tracking-[0.16em]">
                          {crop.category}
                        </span>
                      </div>

                      {isUpcoming ? (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#F4F0E6]/92 text-[#6B470D] font-mono text-[10px] font-semibold uppercase tracking-[0.1em] shrink-0">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#B98220]" />
                          Coming Soon
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#07120D]/80 text-[#F4F1E8] font-mono text-[10px] font-medium uppercase tracking-[0.1em] border border-[#F4F1E8]/15 shrink-0">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#B6F25B]" />
                          Active
                        </span>
                      )}
                    </div>

                    {/* Bottom Editorial Caption & Dual-Model Separation */}
                    <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6 flex flex-col justify-end space-y-3.5">
                      <div className="flex items-end justify-between gap-3">
                        <div className="space-y-1 min-w-0">
                          {botanicalName && (
                            <p className="font-mono text-[11px] italic text-[#F4F1E8]/75 tracking-[0.02em] truncate">
                              {botanicalName}
                            </p>
                          )}
                          <h3 className="font-display font-light text-[28px] sm:text-[30px] leading-[1.04] tracking-[-0.015em] text-[#F4F1E8]">
                            {crop.name}
                          </h3>
                        </div>

                        <span
                          aria-hidden="true"
                          className="w-9 h-9 rounded-full bg-[#F4F0E6] text-[#0C1F17] flex items-center justify-center shrink-0 opacity-0 translate-y-1.5 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300 ease-out"
                        >
                          <ArrowUpRight className="w-4 h-4" />
                        </span>
                      </div>

                      {/* Hairline Dual-Model Readout */}
                      <div className="pt-3 border-t border-[#F4F1E8]/20 flex items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-[0.1em]">
                        <span
                          className={
                            isUpcoming ? "text-[#E7D8B8]" : "text-[#B6F25B]"
                          }
                        >
                          {isUpcoming
                            ? "Vision: Soon"
                            : `${classesCount} ${classesCount === 1 ? "class" : "classes"}`}
                        </span>

                        <span className="text-[#F4F1E8]/78">
                          {hasYieldForecast ? "FAO Yield Active" : "Vision Only"}
                        </span>
                      </div>
                    </div>
                  </motion.button>
                );
              })}
            </AnimatePresence>
          </motion.div>
        ) : (
          /* ================= POLISHED EMPTY STATE ================= */
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="py-20 px-6 sm:px-12 rounded-[24px] bg-[#FAF7F0] border border-[#0C1F17]/12 text-center flex flex-col items-center space-y-5"
          >
            <div className="w-14 h-14 rounded-full bg-[#EAE4D6] border border-[#0C1F17]/10 flex items-center justify-center text-[#274F39]">
              <Sprout className="w-6 h-6" />
            </div>

            <div className="space-y-2 max-w-md">
              <h3 className="font-display text-3xl font-light text-[#0C1F17]">
                No crops match your selection.
              </h3>
              <p className="font-sans text-sm text-[#4B6356] leading-relaxed">
                {search.trim()
                  ? `No botanical entries matched "${search.trim()}" under the current status and category filters.`
                  : "Try switching status or botanical category to explore the full agricultural index."}
              </p>
            </div>

            <button
              type="button"
              onClick={resetFilters}
              className="mt-1 px-6 py-2.5 rounded-full bg-[#0C1F17] text-[#F4F0E6] font-mono text-[11px] uppercase tracking-[0.14em] hover:bg-[#193B2C] transition-colors cursor-pointer"
            >
              Reset all filters
            </button>
          </motion.div>
        )}

        {/* Modal Dialog for Crop Disease Classes & Model Details */}
        <CropDetailDialog
          crop={selectedCrop}
          isOpen={dialogOpen}
          onClose={() => setDialogOpen(false)}
          onDiagnoseCrop={() => router.push("/diagnosis")}
        />
        </div>
      </div>
    </section>
  );
};
