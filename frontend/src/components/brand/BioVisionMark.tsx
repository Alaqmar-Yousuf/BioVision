import React from "react";

interface BioVisionMarkProps {
  className?: string;
  size?: number;
  variant?: "dark" | "light" | "badge";
}

/**
 * BioVision signature emblem: a botanical leaf silhouette intersected by a
 * scientific optical midrib and aperture reticle corners.
 * Designed to stay crisp from 16px favicons up to hero/intro display sizes.
 */
export const BioVisionMark: React.FC<BioVisionMarkProps> = ({
  className = "",
  size = 24,
  variant = "dark",
}) => {
  const leafStroke = variant === "light" ? "#0C1F17" : "#F4F1E8";
  const veinStroke = variant === "light" ? "#3B7012" : "#B6F25B";
  const bracketStroke =
    variant === "light" ? "rgba(12, 31, 23, 0.35)" : "rgba(182, 242, 91, 0.55)";

  if (variant === "badge") {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`shrink-0 ${className}`}
        aria-hidden="true"
      >
        <rect width="36" height="36" rx="10" fill="#0C2118" />
        <rect
          x="0.75"
          y="0.75"
          width="34.5"
          height="34.5"
          rx="9.25"
          stroke="rgba(182, 242, 91, 0.28)"
          strokeWidth="1.5"
        />
        {/* Subtle scientific aperture corners */}
        <path
          d="M7 12V8.5C7 7.67157 7.67157 7 8.5 7H12M24 7H27.5C28.3284 7 29 7.67157 29 8.5V12M29 24V27.5C29 28.3284 28.3284 29 27.5 29H24M12 29H8.5C7.67157 29 7 28.3284 7 27.5V24"
          stroke="rgba(182, 242, 91, 0.4)"
          strokeWidth="1.3"
          strokeLinecap="round"
        />
        {/* Botanical leaf contour */}
        <path
          d="M18 8.5C22.8 11.4 25.5 15.6 25.5 20.1C25.5 24.4 22.1 27.5 18 27.5C13.9 27.5 10.5 24.4 10.5 20.1C10.5 15.6 13.2 11.4 18 8.5Z"
          stroke="#F4F1E8"
          strokeWidth="1.75"
          strokeLinejoin="round"
        />
        {/* Optical midrib & lateral veins */}
        <path
          d="M18 13V26M18 17.5L21.5 15.2M18 21.5L14.5 19.2"
          stroke="#B6F25B"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        {/* Focal node */}
        <circle cx="18" cy="17.5" r="1.7" fill="#B6F25B" />
      </svg>
    );
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 ${className}`}
      aria-hidden="true"
    >
      {/* Scientific optical corner brackets */}
      <path
        d="M4 9.5V5.5C4 4.67157 4.67157 4 5.5 4H9.5M22.5 4H26.5C27.3284 4 28 4.67157 28 5.5V9.5M28 22.5V26.5C28 27.3284 27.3284 28 26.5 28H22.5M9.5 28H5.5C4.67157 28 4 27.3284 4 26.5V22.5"
        stroke={bracketStroke}
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      {/* Botanical leaf contour */}
      <path
        d="M16 6.5C20.5 9.2 23 13.2 23 17.4C23 21.4 19.9 24.5 16 24.5C12.1 24.5 9 21.4 9 17.4C9 13.2 11.5 9.2 16 6.5Z"
        stroke={leafStroke}
        strokeWidth="1.75"
        strokeLinejoin="round"
      />
      {/* Central midrib and diagonal venation */}
      <path
        d="M16 10.5V24M16 15.2L19.4 13M16 19L12.6 16.8"
        stroke={veinStroke}
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      {/* Optical analysis focal point */}
      <circle cx="16" cy="15.2" r="1.6" fill={veinStroke} />
    </svg>
  );
};

interface BioVisionWordmarkProps {
  className?: string;
  markSize?: number;
  variant?: "dark" | "light" | "badge";
  showTagline?: boolean;
}

export const BioVisionWordmark: React.FC<BioVisionWordmarkProps> = ({
  className = "",
  markSize = 24,
  variant = "badge",
  showTagline = false,
}) => {
  const textColor = variant === "light" ? "text-[#0C1F17]" : "text-[#F4F1E8]";
  const subColor = variant === "light" ? "text-[#425B4F]" : "text-[#8EA496]";

  return (
    <span className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <BioVisionMark size={markSize} variant={variant} />
      <span className="flex flex-col leading-none">
        <span
          className={`font-display font-medium tracking-[-0.015em] ${textColor} ${
            showTagline ? "text-lg" : "text-[15px]"
          }`}
        >
          Bio<span className="italic font-light">Vision</span>
        </span>
        {showTagline && (
          <span
            className={`font-mono text-[9px] uppercase tracking-[0.2em] mt-1 ${subColor}`}
          >
            Agricultural Intelligence
          </span>
        )}
      </span>
    </span>
  );
};

interface BotanicalDividerProps {
  className?: string;
  tone?: "dark" | "light";
}

/**
 * Restrained leaf-vein hairline divider used between major sections.
 */
export const BotanicalDivider: React.FC<BotanicalDividerProps> = ({
  className = "",
  tone = "dark",
}) => {
  const lineClass = tone === "light" ? "bg-[#0C1F17]/15" : "bg-[#F4F1E8]/12";
  const veinStroke = tone === "light" ? "#3B7012" : "#B6F25B";

  return (
    <div
      aria-hidden="true"
      className={`w-full flex items-center gap-4 ${className}`}
    >
      <span className={`flex-1 h-[1px] ${lineClass}`} />
      <svg
        width="20"
        height="14"
        viewBox="0 0 20 14"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="opacity-70 shrink-0"
      >
        <path
          d="M10 1C13.5 3 15.5 5.6 15.5 8.5C15.5 11.2 13.1 13 10 13C6.9 13 4.5 11.2 4.5 8.5C4.5 5.6 6.5 3 10 1Z"
          stroke={veinStroke}
          strokeWidth="1.2"
        />
        <line
          x1="10"
          y1="3.5"
          x2="10"
          y2="12.5"
          stroke={veinStroke}
          strokeWidth="1"
          strokeLinecap="round"
        />
      </svg>
      <span className={`flex-1 h-[1px] ${lineClass}`} />
    </div>
  );
};
