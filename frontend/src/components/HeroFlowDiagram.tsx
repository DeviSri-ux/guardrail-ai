"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { Building2, ShieldAlert, UserCheck } from "lucide-react";

export function HeroFlowDiagram() {
  const [mode, setMode] = useState<"attack" | "safe">("attack");
  const [burstKey, setBurstKey] = useState(0);

  const isAttack = mode === "attack";

  function selectMode(next: "attack" | "safe") {
    setMode(next);
    setBurstKey((k) => k + 1);
  }

  return (
    <div className="enterprise-card-brand relative overflow-hidden">
      {/* Compact Interactive Toggle Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3">
        <div className="inline-flex items-center gap-2">
          <span
            className={`h-2 w-2 rounded-full ${
              isAttack ? "bg-[#E11D48]" : "bg-[#059669]"
            }`}
          />
          <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#475569]">
            Live Firewall Motion
          </span>
        </div>

        <div className="inline-flex rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-1">
          <button
            type="button"
            onClick={() => selectMode("attack")}
            className={`rounded-lg px-3 py-1 text-xs font-semibold transition-colors ${
              isAttack
                ? "bg-[#E11D48] text-[#FFFFFF]"
                : "text-[#475569] hover:text-[#1E293B]"
            }`}
          >
            Simulate Attack
          </button>
          <button
            type="button"
            onClick={() => selectMode("safe")}
            className={`rounded-lg px-3 py-1 text-xs font-semibold transition-colors ${
              !isAttack
                ? "bg-[#059669] text-[#FFFFFF]"
                : "text-[#475569] hover:text-[#1E293B]"
            }`}
          >
            Simulate Safe Traffic
          </button>
        </div>
      </div>

      {/* Zero-Text-Clutter Visual Storytelling Canvas */}
      <div className="relative overflow-hidden rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC]/70 p-2.5 sm:p-4">
        <svg
          viewBox="0 0 520 260"
          className="h-auto w-full max-w-full select-none"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          role="img"
          aria-label="GuardRail AI real-time interception flow diagram"
        >
          {/* Base Stream Tracks */}
          {/* Top Safe Track: Normal User (84, 72) -> Reactor (252, 130) -> Bank AI (432, 130) */}
          <path
            d="M 88 72 C 155 72, 170 124, 214 128"
            stroke={isAttack ? "#CBD5E1" : "#10B981"}
            strokeOpacity={isAttack ? 0.55 : 0.45}
            strokeWidth="2.5"
            strokeDasharray="5 5"
          />

          {/* Bottom Threat Track: Hacker (84, 188) -> Reactor Barrier (212, 136) */}
          <path
            d="M 88 188 C 155 188, 170 138, 212 134"
            stroke={isAttack ? "#E11D48" : "#CBD5E1"}
            strokeOpacity={isAttack ? 0.45 : 0.55}
            strokeWidth="2.5"
            strokeDasharray="5 5"
          />

          {/* Post-Gate Safe Track: Reactor Exit (296, 130) -> Bank AI Core (404, 130) */}
          <path
            d="M 296 130 L 402 130"
            stroke={isAttack ? "#CBD5E1" : "#059669"}
            strokeOpacity={isAttack ? 0.45 : 0.6}
            strokeWidth="2.5"
            strokeDasharray="5 5"
          />

          {/* Continuous Safe Emerald Particles (Pass through "G" gate into Bank AI) */}
          <motion.circle
            key={`safe-p1-${burstKey}`}
            r={!isAttack ? 5.5 : 4}
            fill="#10B981"
            initial={{ offsetDistance: "0%" }}
            animate={{
              cx: [88, 165, 255, 345, 404],
              cy: [72, 102, 130, 130, 130],
              opacity: isAttack ? [0.2, 0.5, 0.5, 0.5, 0] : [0, 1, 1, 1, 0],
              scale: isAttack ? 0.85 : [0.9, 1.15, 1, 1.15, 0.8],
            }}
            transition={{
              duration: isAttack ? 2.8 : 1.7,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          />
          {!isAttack && (
            <motion.circle
              key={`safe-p2-${burstKey}`}
              r="4.5"
              fill="#059669"
              animate={{
                cx: [88, 165, 255, 345, 404],
                cy: [72, 102, 130, 130, 130],
                opacity: [0, 1, 1, 1, 0],
              }}
              transition={{
                duration: 1.7,
                delay: 0.85,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            />
          )}

          {/* Threat Particles: Hit the "G" Shield Barrier and Bounce / Dissolve */}
          <motion.circle
            key={`threat-p1-${burstKey}`}
            r={isAttack ? 6 : 4}
            fill="#E11D48"
            animate={{
              cx: [88, 152, 204, 184, 174],
              cy: [188, 162, 135, 160, 176],
              opacity: isAttack ? [0, 1, 1, 0.7, 0] : [0, 0.4, 0.45, 0.2, 0],
              scale: isAttack ? [0.9, 1.15, 1.2, 0.7, 0.2] : 0.8,
            }}
            transition={{
              duration: isAttack ? 1.55 : 2.8,
              repeat: Infinity,
              ease: "easeOut",
            }}
          />
          {isAttack && (
            <motion.circle
              key={`threat-p2-${burstKey}`}
              r="4.5"
              fill="#E11D48"
              animate={{
                cx: [88, 152, 204, 186, 176],
                cy: [188, 162, 135, 120, 112],
                opacity: [0, 1, 1, 0.65, 0],
                scale: [0.8, 1.1, 1.1, 0.5, 0.15],
              }}
              transition={{
                duration: 1.55,
                delay: 0.78,
                repeat: Infinity,
                ease: "easeOut",
              }}
            />
          )}

          {/* Impact Shield Flash Ring at Barrier (204, 135) when Attack Hits */}
          <motion.circle
            key={`impact-${burstKey}`}
            cx="204"
            cy="135"
            r="14"
            stroke="#E11D48"
            strokeWidth="2.5"
            fill="#FFF1F2"
            animate={
              isAttack
                ? { scale: [0.4, 1.35, 1.6], opacity: [0, 0.85, 0] }
                : { opacity: 0 }
            }
            style={{ transformOrigin: "204px 135px" }}
            transition={{
              duration: 1.55,
              delay: 0.55,
              repeat: Infinity,
              ease: "easeOut",
            }}
          />

          {/* Centerpiece: Concentric Radar Rings + Glowing GuardRail "G" Shield Reactor */}
          <motion.circle
            cx="252"
            cy="130"
            r="58"
            stroke={isAttack ? "#E11D48" : "#10B981"}
            strokeOpacity="0.18"
            strokeWidth="1.5"
            strokeDasharray="4 4"
            animate={{ rotate: 360 }}
            style={{ transformOrigin: "252px 130px" }}
            transition={{ duration: 18, repeat: Infinity, ease: "linear" }}
          />
          <motion.circle
            cx="252"
            cy="130"
            r="46"
            stroke="#2563EB"
            strokeOpacity="0.22"
            strokeWidth="1.5"
            animate={{ scale: [1, 1.07, 1], opacity: [0.35, 0.7, 0.35] }}
            style={{ transformOrigin: "252px 130px" }}
            transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
          />

          {/* GuardRail "G" Shield Reactor Emblem */}
          <g transform="translate(216, 94)">
            <motion.path
              d="M36 4L64 17V39C64 53.5 51.8 64.2 36 68.5C20.2 64.2 8 53.5 8 39V17L36 4Z"
              fill="#FFFFFF"
              stroke={isAttack ? "#E11D48" : "#2563EB"}
              strokeWidth="2.4"
              strokeLinejoin="round"
              animate={
                isAttack
                  ? { stroke: ["#2563EB", "#E11D48", "#2563EB"] }
                  : { stroke: "#2563EB" }
              }
              transition={{ duration: 1.55, repeat: Infinity }}
            />
            <path
              d="M36 9.5L58.5 20V38.5C58.5 50.1 48.8 58.9 36 62.6C23.2 58.9 13.5 50.1 13.5 38.5V20L36 9.5Z"
              fill="#EFF6FF"
            />
            {/* Bold Architectural "G" */}
            <path
              d="M44 25.5C41.6 23.1 38.3 21.8 34.4 21.8C26.2 21.8 20.6 27.6 20.6 35.8C20.6 44 26.2 49.8 34.6 49.8C40.4 49.8 44.6 46.9 46 42.1V36.4H35.2"
              stroke="#1E293B"
              strokeWidth="4.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Two Vertical Emerald GuardRail Bars */}
            <line
              x1="49"
              y1="24.5"
              x2="49"
              y2="47.5"
              stroke="#059669"
              strokeWidth="3.5"
              strokeLinecap="round"
            />
            <line
              x1="54.5"
              y1="28"
              x2="54.5"
              y2="44"
              stroke="#10B981"
              strokeWidth="2.8"
              strokeLinecap="round"
            />
          </g>

          {/* Left Top Node: Normal User (Emerald Pulse) */}
          <g transform="translate(24, 42)">
            <motion.circle
              cx="32"
              cy="30"
              r="28"
              fill="#ECFDF5"
              stroke="#10B981"
              strokeWidth="1.5"
              animate={!isAttack ? { scale: [1, 1.1, 1] } : { scale: 1 }}
              style={{ transformOrigin: "32px 30px" }}
              transition={{ duration: 1.6, repeat: Infinity }}
            />
            <foreignObject x="16" y="14" width="32" height="32">
              <div className="flex h-full w-full items-center justify-center text-[#059669]">
                <UserCheck className="h-6 w-6" strokeWidth={1.75} />
              </div>
            </foreignObject>
            <text
              x="32"
              y="74"
              textAnchor="middle"
              className="fill-[#1E293B] text-[11px] font-semibold"
            >
              Normal User
            </text>
          </g>

          {/* Left Bottom Node: Malicious Hacker (Crimson Red Pulse) */}
          <g transform="translate(24, 158)">
            <motion.circle
              cx="32"
              cy="30"
              r="28"
              fill="#FFF1F2"
              stroke="#E11D48"
              strokeWidth="1.5"
              animate={isAttack ? { scale: [1, 1.1, 1] } : { scale: 1 }}
              style={{ transformOrigin: "32px 30px" }}
              transition={{ duration: 1.5, repeat: Infinity }}
            />
            <foreignObject x="16" y="14" width="32" height="32">
              <div className="flex h-full w-full items-center justify-center text-[#E11D48]">
                <ShieldAlert className="h-6 w-6" strokeWidth={1.75} />
              </div>
            </foreignObject>
            <text
              x="32"
              y="74"
              textAnchor="middle"
              className="fill-[#1E293B] text-[11px] font-semibold"
            >
              Hacker Bot
            </text>
          </g>

          {/* Right Node: Bank / Enterprise AI Core */}
          <g transform="translate(404, 86)">
            <motion.circle
              cx="44"
              cy="44"
              r="36"
              fill="#FFFFFF"
              stroke={!isAttack ? "#059669" : "#2563EB"}
              strokeWidth="2"
              animate={
                !isAttack
                  ? { scale: [1, 1.07, 1], strokeOpacity: [0.6, 1, 0.6] }
                  : { scale: 1 }
              }
              style={{ transformOrigin: "44px 44px" }}
              transition={{ duration: 1.7, repeat: Infinity }}
            />
            <circle cx="44" cy="44" r="27" fill={!isAttack ? "#ECFDF5" : "#EFF6FF"} />
            <foreignObject x="26" y="26" width="36" height="36">
              <div
                className={`flex h-full w-full items-center justify-center ${
                  !isAttack ? "text-[#059669]" : "text-[#2563EB]"
                }`}
              >
                <Building2 className="h-6 w-6" strokeWidth={1.75} />
              </div>
            </foreignObject>
            <text
              x="44"
              y="96"
              textAnchor="middle"
              className="fill-[#1E293B] text-[11px] font-bold"
            >
              Bank AI Core
            </text>
          </g>
        </svg>

        {/* Minimal Single-Pill Status Footer */}
        <div className="mt-2 flex items-center justify-between px-2">
          <span className="font-mono text-[11px] font-semibold text-[#2563EB]">
            GuardRail &ldquo;G&rdquo; Shield
          </span>
          <span
            className={`rounded-full px-3 py-0.5 font-mono text-[11px] font-semibold ${
              isAttack
                ? "bg-[#FFF1F2] text-[#E11D48]"
                : "bg-[#ECFDF5] text-[#059669]"
            }`}
          >
            {isAttack ? "Threat Blocked at Gate" : "Safe Stream Verified"}
          </span>
        </div>
      </div>
    </div>
  );
}
