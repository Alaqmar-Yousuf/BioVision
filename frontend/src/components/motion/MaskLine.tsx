"use client";

import React, { useEffect, useState } from "react";
import { motion, useReducedMotion } from "motion/react";

export interface MaskLineProps {
  children: React.ReactNode;
  delay?: number;
  duration?: number;
  className?: string;
  wrapperClassName?: string;
}

export const MaskLine: React.FC<MaskLineProps> = ({
  children,
  delay = 0,
  duration = 0.6,
  className = "",
  wrapperClassName = "",
}) => {
  const prefersReducedMotion = useReducedMotion();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    // Safety timer to ensure headings reveal reliably across all viewports & smooth scroll engines
    const timer = setTimeout(() => {
      setMounted(true);
    }, Math.max(50, delay * 1000));
    return () => clearTimeout(timer);
  }, [delay]);

  if (prefersReducedMotion) {
    return <span className={className}>{children}</span>;
  }

  return (
    <span
      className={`relative inline-block overflow-hidden align-top ${wrapperClassName}`}
    >
      <motion.span
        initial={{ y: "100%", opacity: 0 }}
        animate={mounted ? { y: "0%", opacity: 1 } : { y: "0%", opacity: 1 }}
        whileInView={{ y: "0%", opacity: 1 }}
        viewport={{ once: true }}
        transition={{
          duration,
          delay,
          ease: [0.22, 1, 0.36, 1],
        }}
        className={`inline-block ${className}`}
      >
        {children}
      </motion.span>
    </span>
  );
};
