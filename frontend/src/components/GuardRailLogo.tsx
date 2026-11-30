"use client";

import React from "react";
import { motion } from "framer-motion";

interface GuardRailLogoProps {
  compact?: boolean;
  animate?: boolean;
  className?: string;
}

export function GuardRailLogo({
  compact = false,
  animate = true,
  className = "",
}: GuardRailLogoProps) {
  return (
    <div className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <svg
        width="36"
        height="36"
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-label="GuardRail AI G-Monogram Security Emblem"
        className="shrink-0"
      >
        {/* Sleek Hexagonal Shield Frame (#1E293B / #2563EB) */}
        <motion.path
          d="M20 2.5L34.5 9.8V21.5C34.5 29.3 28.2 35.1 20 37.5C11.8 35.1 5.5 29.3 5.5 21.5V9.8L20 2.5Z"
          fill="#FFFFFF"
          stroke="#2563EB"
          strokeWidth="2"
          strokeLinejoin="round"
          pathLength={1}
          strokeDasharray="1"
          initial={animate ? { strokeDashoffset: 1, opacity: 0 } : { strokeDashoffset: 0, opacity: 1 }}
          animate={{ strokeDashoffset: 0, opacity: 1 }}
          transition={{ duration: 0.45, ease: "easeOut" }}
        />

        {/* Subtle Inner Hexagonal Facet */}
        <path
          d="M20 5.6L31.5 11.4V21.2C31.5 27.4 26.5 32.1 20 34.1C13.5 32.1 8.5 27.4 8.5 21.2V11.4L20 5.6Z"
          fill="#EFF6FF"
          stroke="#DBEAFE"
          strokeWidth="1"
          strokeLinejoin="round"
        />

        {/* Bold Architectural Letter "G" (#1E293B) with Open Right Gate */}
        <motion.path
          d="M24.2 14.2C22.9 12.9 21.2 12.2 19.2 12.2C14.8 12.2 11.8 15.4 11.8 19.8C11.8 24.3 14.8 27.4 19.3 27.4C22.4 27.4 24.7 25.8 25.4 23.2V20.2H19.6"
          stroke="#1E293B"
          strokeWidth="2.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          pathLength={1}
          strokeDasharray="1"
          initial={animate ? { strokeDashoffset: 1, opacity: 0 } : { strokeDashoffset: 0, opacity: 1 }}
          animate={{ strokeDashoffset: 0, opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.15, ease: "easeOut" }}
        />

        {/* Two Vertical Emerald Green GuardRail Gate Bars Guarding the "G" Opening */}
        <motion.path
          d="M26.8 13.8V26.2"
          stroke="#059669"
          strokeWidth="2.3"
          strokeLinecap="round"
          initial={animate ? { scaleY: 0, opacity: 0 } : { scaleY: 1, opacity: 1 }}
          animate={{ scaleY: 1, opacity: 1 }}
          style={{ transformOrigin: "26.8px 20px" }}
          transition={{ duration: 0.35, delay: 0.45, ease: "easeOut" }}
        />
        <motion.path
          d="M29.8 15.6V24.4"
          stroke="#10B981"
          strokeWidth="1.9"
          strokeLinecap="round"
          initial={animate ? { scaleY: 0, opacity: 0 } : { scaleY: 1, opacity: 1 }}
          animate={{ scaleY: 1, opacity: 1 }}
          style={{ transformOrigin: "29.8px 20px" }}
          transition={{ duration: 0.35, delay: 0.55, ease: "easeOut" }}
        />
      </svg>

      {!compact && (
        <motion.div
          className="flex items-center gap-1.5"
          initial={animate ? { opacity: 0, x: -6 } : { opacity: 1, x: 0 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.35, delay: 0.6, ease: "easeOut" }}
        >
          <span className="font-display text-[18px] font-bold tracking-tight text-[#1E293B]">
            GuardRail
          </span>
          <span className="rounded-md bg-[#2563EB] px-1.5 py-0.5 font-mono text-[10px] font-semibold tracking-wider text-[#FFFFFF]">
            AI
          </span>
        </motion.div>
      )}
    </div>
  );
}
