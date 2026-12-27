"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, useReducedMotion } from "motion/react";
import {
  Sparkles,
  Sprout,
  Scan,
  TrendingUp,
  FileText,
  Cpu,
} from "lucide-react";
import { API_BASE_URL } from "@/config/api";
import { useAppStore, type ServerStatus } from "@/store/useAppStore";
import { BioVisionWordmark } from "@/components/brand/BioVisionMark";
import type { HealthResponse } from "@/types";

const STATUS_META: Record<
  ServerStatus,
  { label: string; title: string; pillClass: string; dotClass: string }
> = {
  ready: {
    label: "Engine Online",
    title: "API Status: Engine Online",
    pillClass: "bg-[#34D399]/10 border-[#34D399]/25 text-[#A7F3D0]",
    dotClass: "bg-[#34D399] shadow-[0_0_6px_#34D399]",
  },
  waking: {
    label: "Waking",
    title: "API Status: Waking Model…",
    pillClass: "bg-[#E9AE3D]/10 border-[#E9AE3D]/25 text-[#FDE68A]",
    dotClass: "bg-[#E9AE3D] animate-pulse",
  },
  offline: {
    label: "Offline",
    title: "API Status: Offline",
    pillClass: "bg-[#E86C61]/10 border-[#E86C61]/25 text-[#FECACA]",
    dotClass: "bg-[#E86C61]",
  },
};

function ApiStatusPill({ status }: { status: ServerStatus }) {
  const meta = STATUS_META[status];
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={meta.title}
      title={meta.title}
      className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[10px] font-mono tracking-tight cursor-default transition-colors shrink-0 ${meta.pillClass}`}
    >
      <span aria-hidden="true" className={`w-1.5 h-1.5 rounded-full shrink-0 ${meta.dotClass}`} />
      <span className="whitespace-nowrap">{meta.label}</span>
    </div>
  );
}

export const FloatingNavbar: React.FC = () => {
  const pathname = usePathname();
  const prefersReducedMotion = useReducedMotion();
  const serverStatus = useAppStore((s) => s.serverStatus);
  const setServerStatus = useAppStore((s) => s.setServerStatus);

  const diagnosisData = useAppStore((s) => s.diagnosisData);
  const yieldData = useAppStore((s) => s.yieldData);

  const navItems = [
    { href: "/", label: "Overview", icon: Sparkles, indicator: false },
    { href: "/crops", label: "Crops", icon: Sprout, indicator: false },
    { href: "/diagnosis", label: "Diagnosis", icon: Scan, indicator: !!diagnosisData },
    { href: "/forecast", label: "Forecast", icon: TrendingUp, indicator: !!yieldData },
    { href: "/reports", label: "Reports", icon: FileText, indicator: !!diagnosisData && !!yieldData },
    { href: "/metrics", label: "Metrics", icon: Cpu, indicator: false },
  ];

  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 40);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    let isMounted = true;
    const checkHealth = async () => {
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 6000);
        const res = await fetch(`${API_BASE_URL}/api/health`, {
          cache: "no-store",
          signal: controller.signal,
        });
        clearTimeout(timeoutId);

        if (res.ok) {
          const data: HealthResponse = await res.json();
          if (isMounted) {
            if (data.disease_model_loaded || data.status === "online") {
              setServerStatus("ready");
            } else {
              setServerStatus("waking");
            }
          }
        } else {
          if (isMounted) setServerStatus("waking");
        }
      } catch {
        if (isMounted) setServerStatus("offline");
      }
    };

    checkHealth();
    const interval = setInterval(checkHealth, 10000);
    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, [setServerStatus]);

  return (
    <>
      {/* ================= DESKTOP FLOATING PILL NAVBAR ================= */}
      <motion.header
        initial={{ y: -80, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{
          duration: prefersReducedMotion ? 0.1 : 0.35,
          ease: [0.22, 1, 0.36, 1],
        }}
        className="fixed top-5 left-1/2 -translate-x-1/2 z-50 hidden md:block select-none max-w-[96vw]"
      >
        <div
          className={`flex items-center gap-0.5 lg:gap-1 px-2 lg:px-2.5 py-1.5 rounded-full bg-[#07120D]/92 border backdrop-blur-xl transition-all duration-300 ${
            isScrolled
              ? "border-[rgba(182,242,91,0.28)] shadow-[0_18px_44px_rgba(2,8,5,0.75)]"
              : "border-[rgba(182,242,91,0.16)] shadow-[0_12px_32px_rgba(2,8,5,0.55)]"
          }`}
        >
          <Link
            href="/"
            prefetch={true}
            className="flex items-center pl-1 pr-1.5 lg:pr-2.5 py-0.5 rounded-full hover:bg-white/[0.04] transition-colors cursor-pointer group focus-ring"
            title="BioVision — Agricultural Intelligence"
            aria-label="BioVision Home"
          >
            <BioVisionWordmark markSize={24} variant="badge" />
          </Link>

          <nav className="flex items-center gap-0.5" aria-label="Main Navigation">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive =
                item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  prefetch={true}
                  className={`relative px-2.5 lg:px-3 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer focus-ring select-none whitespace-nowrap ${
                    isActive
                      ? "text-[#07120D] font-semibold"
                      : "text-[#B1C2B6] hover:text-[#F4F1E8]"
                  }`}
                >
                  {isActive && (
                    <motion.div
                      layoutId="activeNavPill"
                      transition={{
                        type: "spring",
                        stiffness: 450,
                        damping: 34,
                      }}
                      className="absolute inset-0 rounded-full bg-[#B6F25B] shadow-[0_2px_14px_rgba(182,242,91,0.28)]"
                    />
                  )}

                  <span className="relative z-10 flex items-center gap-1.5">
                    <Icon className="w-3.5 h-3.5 hidden lg:block" />
                    <span>{item.label}</span>
                    {item.indicator && (
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          isActive
                            ? "bg-[#07120D]"
                            : "bg-[#B6F25B] shadow-[0_0_6px_#B6F25B]"
                        }`}
                      />
                    )}
                  </span>
                </Link>
              );
            })}
          </nav>

          <div className="w-[1px] h-3.5 bg-[#F4F1E8]/12 mx-0.5" />

          {/* API Health Status Pill */}
          <ApiStatusPill status={serverStatus} />
        </div>
      </motion.header>

      {/* ================= MOBILE TOP BRAND + STATUS BAR (< 768px) ================= */}
      <div className="fixed top-3 left-3 right-3 z-50 flex md:hidden items-center justify-between px-3 py-1.5 rounded-full bg-[#07120D]/92 border border-[rgba(182,242,91,0.16)] backdrop-blur-xl shadow-[0_10px_28px_rgba(2,8,5,0.65)] select-none">
        <Link
          href="/"
          prefetch={true}
          className="flex items-center py-0.5 pr-2 rounded-full focus-ring"
          aria-label="BioVision Home"
        >
          <BioVisionWordmark markSize={20} variant="badge" />
        </Link>

        <ApiStatusPill status={serverStatus} />
      </div>

      {/* ================= MOBILE BOTTOM TAB BAR (< 768px) ================= */}
      <nav
        aria-label="Mobile Navigation"
        className="fixed bottom-3 left-3 right-3 z-50 block md:hidden select-none"
      >
        <div className="flex items-center justify-around py-1 px-1 rounded-full bg-[#07120D]/95 border border-[rgba(182,242,91,0.18)] backdrop-blur-xl shadow-[0_12px_36px_rgba(2,8,5,0.85)]">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive =
              item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                prefetch={true}
                className={`relative flex flex-col items-center justify-center min-w-[46px] min-h-[44px] py-1 px-1 rounded-full transition-all focus-ring ${
                  isActive ? "text-[#B6F25B]" : "text-[#B1C2B6] hover:text-[#F4F1E8]"
                }`}
              >
                {isActive && (
                  <motion.div
                    layoutId="mobileActiveTab"
                    transition={{
                      type: "spring",
                      stiffness: 450,
                      damping: 34,
                    }}
                    className="absolute inset-0 rounded-full bg-white/[0.06] border border-[#B6F25B]/25"
                  />
                )}

                <div className="relative z-10 flex flex-col items-center gap-0.5">
                  <div className="relative">
                    <Icon className="w-4 h-4" />
                    {item.indicator && (
                      <span className="absolute -top-0.5 -right-1 w-1.5 h-1.5 rounded-full bg-[#B6F25B]" />
                    )}
                  </div>
                  <span className="text-[9px] font-mono tracking-tight font-medium">
                    {item.label}
                  </span>
                </div>
              </Link>
            );
          })}

        </div>
      </nav>
    </>
  );
};
