"use client";

import React from "react";

export interface CircularConfidenceGaugeProps {
  percentage: number;
  size?: number;
  strokeWidth?: number;
  label?: string;
  tone?: "dark" | "light";
  className?: string;
}

export const CircularConfidenceGauge: React.FC<CircularConfidenceGaugeProps> = ({
  percentage,
  size = 92,
  strokeWidth = 6,
  label = "Confidence",
  tone = "dark",
  className = "",
}) => {
  const clamped = Math.max(0, Math.min(100, percentage));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (clamped / 100) * circumference;

  const isLight = tone === "light";
  const color = isLight
    ? clamped >= 80
      ? "#3B7012"
      : clamped >= 50
      ? "#B87A14"
      : "#B84237"
    : clamped >= 80
    ? "#B6F25B"
    : clamped >= 50
    ? "#E9AE3D"
    : "#E86C61";

  return (
    <div
      className={`relative inline-flex flex-col items-center justify-center ${className}`}
      style={{ width: size, height: size }}
      role="progressbar"
      aria-valuenow={Math.round(clamped)}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={`${label}: ${Math.round(clamped)}%`}
    >
      <svg
        width={size}
        height={size}
        className="-rotate-90 transform"
        aria-hidden="true"
      >
        {/* Track circle */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={isLight ? "rgba(12, 31, 23, 0.12)" : "rgba(244, 241, 232, 0.1)"}
          strokeWidth={strokeWidth}
          fill="none"
        />
        {/* Fill circle */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={color}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          fill="none"
          className="transition-all duration-1000 ease-out"
        />
      </svg>
      {/* Percentage text in center */}
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span
          className={`font-mono text-base font-bold leading-none tabular-nums ${
            isLight ? "text-[#0C1F17]" : "text-[#F4F1E8]"
          }`}
        >
          {Math.round(clamped)}%
        </span>
        {label && (
          <span
            className={`font-mono text-[9px] uppercase tracking-wider mt-0.5 ${
              isLight ? "text-[#526B5D]" : "text-[#8EA496]"
            }`}
          >
            {label}
          </span>
        )}
      </div>
    </div>
  );
};
