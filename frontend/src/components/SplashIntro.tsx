"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

export function SplashIntro() {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setVisible(false);
    }, 2600);
    return () => clearTimeout(timer);
  }, []);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="guardrail-splash"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.45, ease: "easeInOut" }}
          className="bg-dot-grid-white fixed inset-0 z-50 flex flex-col items-center justify-center px-6"
        >
          <div className="relative flex scale-90 flex-col items-center sm:scale-100">
            {/* Ambient Royal Blue & Emerald Radial Glow */}
            <div
              className="pointer-events-none absolute -top-12 h-56 w-56 rounded-full opacity-75 blur-2xl"
              style={{
                background:
                  "radial-gradient(circle at 40% 40%, rgba(37,99,235,0.18), rgba(16,185,129,0.14), transparent 72%)",
              }}
            />

            {/* Dual Counter-Rotating Concentric Radar Rings with Tick Marks */}
            <div className="relative flex h-44 w-44 items-center justify-center">
              <motion.svg
                viewBox="0 0 180 180"
                className="pointer-events-none absolute inset-0 h-full w-full"
                fill="none"
                animate={{ rotate: 360 }}
                transition={{ duration: 16, repeat: Infinity, ease: "linear" }}
              >
                <circle
                  cx="90"
                  cy="90"
                  r="82"
                  stroke="#2563EB"
                  strokeOpacity="0.22"
                  strokeWidth="1.25"
                  strokeDasharray="4 6"
                />
                {/* Outer cardinal tick marks */}
                <line x1="90" y1="3" x2="90" y2="12" stroke="#2563EB" strokeWidth="1.75" strokeLinecap="round" />
                <line x1="90" y1="168" x2="90" y2="177" stroke="#2563EB" strokeWidth="1.75" strokeLinecap="round" />
                <line x1="3" y1="90" x2="12" y2="90" stroke="#2563EB" strokeWidth="1.75" strokeLinecap="round" />
                <line x1="168" y1="90" x2="177" y2="90" stroke="#2563EB" strokeWidth="1.75" strokeLinecap="round" />
              </motion.svg>

              <motion.svg
                viewBox="0 0 180 180"
                className="pointer-events-none absolute inset-0 h-full w-full"
                fill="none"
                animate={{ rotate: -360 }}
                transition={{ duration: 12, repeat: Infinity, ease: "linear" }}
              >
                <circle
                  cx="90"
                  cy="90"
                  r="66"
                  stroke="#10B981"
                  strokeOpacity="0.3"
                  strokeWidth="1.25"
                  strokeDasharray="2 5"
                />
                {/* Diagonal inner ticks */}
                <line x1="43" y1="43" x2="49" y2="49" stroke="#10B981" strokeWidth="1.6" strokeLinecap="round" />
                <line x1="137" y1="43" x2="131" y2="49" stroke="#10B981" strokeWidth="1.6" strokeLinecap="round" />
                <line x1="43" y1="137" x2="49" y2="131" stroke="#10B981" strokeWidth="1.6" strokeLinecap="round" />
                <line x1="137" y1="137" x2="131" y2="131" stroke="#10B981" strokeWidth="1.6" strokeLinecap="round" />
              </motion.svg>

              {/* Subtle Shockwave Ring when GuardRail Bars Lock */}
              <motion.div
                className="pointer-events-none absolute h-24 w-24 rounded-2xl border-2 border-[#10B981]/50"
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: [0.95, 1.45, 1.7], opacity: [0, 0.7, 0] }}
                transition={{ duration: 0.9, delay: 1.05, ease: "easeOut" }}
              />

              {/* Central Jewel "G" Shield Emblem Container */}
              <div className="relative flex h-24 w-24 items-center justify-center overflow-hidden rounded-2xl border border-[#E2E8F0] bg-[#FFFFFF] shadow-[0_12px_32px_rgba(37,99,235,0.14)] ring-1 ring-inset ring-white/60">
                {/* Vertical Emerald Laser Scan Sweep */}
                <motion.div
                  className="pointer-events-none absolute inset-x-0 top-0 h-5 bg-gradient-to-b from-transparent via-[#10B981]/30 to-transparent"
                  initial={{ y: -24, opacity: 0 }}
                  animate={{ y: [-24, 96], opacity: [0, 1, 1, 0] }}
                  transition={{ duration: 0.75, delay: 0.85, ease: "easeInOut" }}
                />

                <svg
                  width="64"
                  height="64"
                  viewBox="0 0 40 40"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  aria-label="GuardRail AI G-Monogram Intro"
                >
                  {/* Hexagonal Shield Frame */}
                  <motion.path
                    d="M20 2.5L34.5 9.8V21.5C34.5 29.3 28.2 35.1 20 37.5C11.8 35.1 5.5 29.3 5.5 21.5V9.8L20 2.5Z"
                    fill="#EFF6FF"
                    stroke="#2563EB"
                    strokeWidth="2.1"
                    strokeLinejoin="round"
                    pathLength={1}
                    strokeDasharray="1"
                    initial={{ strokeDashoffset: 1, opacity: 0 }}
                    animate={{ strokeDashoffset: 0, opacity: 1 }}
                    transition={{ duration: 0.55, ease: "easeOut" }}
                  />

                  {/* Architectural "G" Monogram */}
                  <motion.path
                    d="M24.2 14.2C22.9 12.9 21.2 12.2 19.2 12.2C14.8 12.2 11.8 15.4 11.8 19.8C11.8 24.3 14.8 27.4 19.3 27.4C22.4 27.4 24.7 25.8 25.4 23.2V20.2H19.6"
                    stroke="#1E293B"
                    strokeWidth="2.9"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    pathLength={1}
                    strokeDasharray="1"
                    initial={{ strokeDashoffset: 1, opacity: 0 }}
                    animate={{ strokeDashoffset: 0, opacity: 1 }}
                    transition={{ duration: 0.6, delay: 0.25, ease: "easeOut" }}
                  />

                  {/* Emerald GuardRail Bars Snapping Into Gate Lock */}
                  <motion.path
                    d="M26.8 13.8V26.2"
                    stroke="#059669"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    initial={{ scaleY: 0, opacity: 0 }}
                    animate={{ scaleY: [0, 1.18, 1], opacity: 1 }}
                    style={{ transformOrigin: "26.8px 20px" }}
                    transition={{ duration: 0.4, delay: 0.85, ease: "easeOut" }}
                  />
                  <motion.path
                    d="M29.8 15.6V24.4"
                    stroke="#10B981"
                    strokeWidth="2.1"
                    strokeLinecap="round"
                    initial={{ scaleY: 0, opacity: 0 }}
                    animate={{ scaleY: [0, 1.18, 1], opacity: 1 }}
                    style={{ transformOrigin: "29.8px 20px" }}
                    transition={{ duration: 0.4, delay: 0.96, ease: "easeOut" }}
                  />
                </svg>
              </div>
            </div>

            {/* Bold Wordmark + Micro-Progress Bar */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.95, ease: "easeOut" }}
              className="mt-4 flex flex-col items-center text-center"
            >
              <div className="flex items-center gap-2">
                <span className="font-display text-2xl font-bold tracking-tight text-[#1E293B] sm:text-3xl">
                  GuardRail
                </span>
                <span className="rounded-lg bg-gradient-to-br from-blue-600 to-blue-500 px-2.5 py-0.5 font-mono text-xs font-bold tracking-wider text-[#FFFFFF] shadow-md shadow-blue-500/25">
                  AI
                </span>
              </div>

              {/* Micro-Progress Bar */}
              <div className="mt-5 w-60">
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#E2E8F0]">
                  <motion.div
                    className="h-full rounded-full bg-gradient-to-r from-blue-600 via-blue-500 to-emerald-500"
                    initial={{ width: "0%" }}
                    animate={{ width: "100%" }}
                    transition={{ duration: 2.15, delay: 0.25, ease: "easeInOut" }}
                  />
                </div>
                <p className="mt-2 font-mono text-[11px] font-medium text-[#475569]">
                  Loading 3-Layer AI Firewall...
                </p>
              </div>
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
