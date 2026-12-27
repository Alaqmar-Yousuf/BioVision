"use client";

import React, { useRef, useState } from "react";
import { motion, useReducedMotion, type HTMLMotionProps } from "motion/react";
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: (string | undefined | null | false)[]) {
  return twMerge(clsx(inputs));
}

export interface ButtonProps extends Omit<HTMLMotionProps<"button">, "ref"> {
  variant?: "primary" | "ghost" | "outline" | "danger";
  size?: "sm" | "md" | "lg";
  magnetic?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = "primary",
      size = "md",
      magnetic = true,
      children,
      disabled,
      onClick,
      type = "button",
      ...props
    },
    ref
  ) => {
    const btnRef = useRef<HTMLButtonElement | null>(null);
    const prefersReducedMotion = useReducedMotion();
    const [position, setPosition] = useState({ x: 0, y: 0 });

    const handleMouseMove = (e: React.MouseEvent<HTMLButtonElement>) => {
      if (!magnetic || prefersReducedMotion || disabled || !btnRef.current) return;
      if (window.matchMedia("(pointer: coarse)").matches) return;
      const rect = btnRef.current.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      const strength = 0.18;
      setPosition({
        x: (e.clientX - centerX) * strength,
        y: (e.clientY - centerY) * strength,
      });
    };

    const handleMouseLeave = () => {
      setPosition({ x: 0, y: 0 });
    };

    const baseStyles =
      "inline-flex items-center justify-center font-medium transition-[background-color,border-color,color,box-shadow,opacity] select-none cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed disabled:pointer-events-none focus-ring rounded-full";

    const variantStyles = {
      primary:
        "bg-[#B6F25B] text-[#07120D] font-semibold hover:bg-[#c5f678] shadow-[0_8px_24px_-8px_rgba(182,242,91,0.3)] active:scale-[0.98]",
      ghost:
        "bg-transparent text-[#B1C2B6] hover:text-[#F4F1E8] hover:bg-[#F4F1E8]/[0.05] border border-transparent",
      outline:
        "bg-transparent text-[#F4F1E8] border border-[#F4F1E8]/18 hover:border-[#B6F25B]/45 hover:bg-[#F4F1E8]/[0.05]",
      danger:
        "bg-[#E86C61]/12 text-[#F5B4AE] border border-[#E86C61]/30 hover:bg-[#E86C61]/22",
    };

    const sizeStyles = {
      sm: "text-xs px-3.5 py-1.5 gap-1.5",
      md: "text-sm px-5 py-2.5 gap-2",
      lg: "text-base px-7 py-3.5 gap-2.5",
    };

    return (
      <motion.button
        ref={(node) => {
          btnRef.current = node;
          if (typeof ref === "function") ref(node);
          else if (ref) (ref as React.MutableRefObject<HTMLButtonElement | null>).current = node;
        }}
        type={type}
        animate={prefersReducedMotion ? {} : { x: position.x, y: position.y }}
        transition={{ type: "spring", stiffness: 350, damping: 25, mass: 0.5 }}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        onClick={onClick}
        className={cn(baseStyles, variantStyles[variant], sizeStyles[size], className)}
        disabled={disabled}
        aria-disabled={disabled}
        {...props}
      >
        {children}
      </motion.button>
    );
  }
);

Button.displayName = "Button";
