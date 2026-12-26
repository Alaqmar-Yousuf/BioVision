"use client";

import React, { useEffect, useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";

export const IntroAnimation: React.FC = () => {
  const prefersReducedMotion = useReducedMotion();
  const [showIntro, setShowIntro] = useState(false);

  useEffect(() => {
    if (prefersReducedMotion) {
      return;
    }

    const raf = requestAnimationFrame(() => {
      try {
        const seen = sessionStorage.getItem("biovision_intro_seen");
        if (!seen) {
          setShowIntro(true);
        }
      } catch {
        // In private browsing or restricted environments, don't block user
      }
    });

    return () => cancelAnimationFrame(raf);
  }, [prefersReducedMotion]);

  const handleDismiss = () => {
    try {
      sessionStorage.setItem("biovision_intro_seen", "true");
    } catch {
      // Ignore storage errors
    }
    setShowIntro(false);
  };

  useEffect(() => {
    if (!showIntro) return;

    // Auto dismiss quickly so first-time visitors reach the hero swiftly
    const timer = setTimeout(() => {
      handleDismiss();
    }, 1050);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" || e.key === " ") {
        handleDismiss();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [showIntro]);

  return (
    <AnimatePresence>
      {showIntro && (
        <motion.div
          key="intro-screen"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.04 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          onClick={handleDismiss}
          role="dialog"
          aria-label="BioVision intro animation"
          className="fixed inset-0 z-[10000] flex flex-col items-center justify-center bg-[#07120D] select-none cursor-pointer"
        >
          {/* Subtle Ambient Glow */}
          <div className="absolute w-[400px] h-[400px] rounded-full bg-[#B6F25B]/8 blur-[100px] pointer-events-none" />

          {/* SVG Botanical Prism Logo with Stroke Animation */}
          <div className="relative z-10 flex flex-col items-center space-y-6">
            <svg
              width="88"
              height="88"
              viewBox="0 0 88 88"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="w-20 h-20 sm:w-22 sm:h-22"
            >
              {/* Outer rounded aperture frame */}
              <motion.rect
                x="10"
                y="10"
                width="68"
                height="68"
                rx="18"
                stroke="rgba(182, 242, 91, 0.35)"
                strokeWidth="1.5"
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
              />

              {/* Scientific optical corner brackets */}
              <motion.path
                d="M21 30V23C21 21.8954 21.8954 21 23 21H30M58 21H65C66.1046 21 67 21.8954 67 23V30M67 58V65C67 66.1046 66.1046 67 65 67H58M30 67H23C21.8954 67 21 66.1046 21 65V58"
                stroke="rgba(182, 242, 91, 0.55)"
                strokeWidth="1.75"
                strokeLinecap="round"
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1], delay: 0.08 }}
              />

              {/* Botanical leaf silhouette */}
              <motion.path
                d="M44 23C53 28.5 58 36.2 58 44.5C58 52.3 51.7 58.5 44 58.5C36.3 58.5 30 52.3 30 44.5C30 36.2 35 28.5 44 23Z"
                stroke="#F4F1E8"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1], delay: 0.1 }}
              />

              {/* Optical midrib & lateral veins */}
              <motion.path
                d="M44 31V57M44 40L50.5 35.8M44 47.5L37.5 43.3"
                stroke="#B6F25B"
                strokeWidth="2"
                strokeLinecap="round"
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1], delay: 0.28 }}
              />

              {/* Focal point */}
              <motion.circle
                cx="44"
                cy="40"
                r="2.8"
                fill="#B6F25B"
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.3, delay: 0.5 }}
              />
            </svg>

            {/* Wordmark Fade */}
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
              className="text-center"
            >
              <span className="font-display text-2xl font-medium tracking-tight text-[#F4F1E8]">
                Bio<span className="italic font-light">Vision</span>
              </span>
              <div className="text-[10px] font-mono uppercase tracking-[0.26em] text-[#B6F25B]/85 mt-1.5">
                Agricultural Intelligence
              </div>
            </motion.div>
          </div>

          {/* Skip hint */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.6 }}
            transition={{ delay: 0.5 }}
            className="absolute bottom-10 text-[10px] font-mono text-[#B1C2B6] tracking-widest uppercase"
          >
            Click or press Esc to skip
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
