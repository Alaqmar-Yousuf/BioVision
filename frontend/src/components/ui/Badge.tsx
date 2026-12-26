import React from "react";
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: (string | undefined | null | false)[]) {
  return twMerge(clsx(inputs));
}

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: "lime" | "emerald" | "amber" | "danger" | "neutral";
  size?: "sm" | "md";
  dot?: boolean;
  children: React.ReactNode;
}

export const Badge: React.FC<BadgeProps> = ({
  className,
  variant = "lime",
  size = "md",
  dot = false,
  children,
  ...props
}) => {
  const base =
    "inline-flex items-center font-mono font-medium rounded-full border transition-colors select-none";

  const variants = {
    lime: "bg-[#B6F25B]/12 text-[#B6F25B] border-[#B6F25B]/28",
    emerald: "bg-[#34D399]/12 text-[#34D399] border-[#34D399]/28",
    amber: "bg-[#E9AE3D]/12 text-[#E9AE3D] border-[#E9AE3D]/30",
    danger: "bg-[#E86C61]/12 text-[#F5B4AE] border-[#E86C61]/30",
    neutral: "bg-[#F4F1E8]/[0.05] text-[#B1C2B6] border-[#F4F1E8]/12",
  };

  const dotColors = {
    lime: "bg-[#B6F25B]",
    emerald: "bg-[#34D399]",
    amber: "bg-[#E9AE3D]",
    danger: "bg-[#E86C61]",
    neutral: "bg-[#8EA496]",
  };

  const sizes = {
    sm: "text-[10px] px-2 py-0.5 gap-1 tracking-wider uppercase",
    md: "text-xs px-2.5 py-1 gap-1.5 tracking-wide",
  };

  return (
    <span className={cn(base, variants[variant], sizes[size], className)} {...props}>
      {dot && <span className={cn("w-1.5 h-1.5 rounded-full flex-shrink-0", dotColors[variant])} />}
      {children}
    </span>
  );
};
