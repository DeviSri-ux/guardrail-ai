"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Activity,
  ArrowRight,
  Lock,
  ShieldAlert,
  ShieldCheck,
  Terminal,
  Timer,
} from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { fetchAnalytics } from "@/lib/api";
import type { AnalyticsResponse } from "@/lib/types";

export default function ThreatCenterPage() {
  const [data, setData] = useState<AnalyticsResponse | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    fetchAnalytics()
      .then(setData)
      .catch((err) =>
        setErrorMsg(
          err instanceof Error ? err.message : "Could not load Threat Center data."
        )
      );
  }, []);

  if (errorMsg) {
    return (
      <div className="enterprise-card-threat text-sm text-[#E11D48]">
        Could not load Threat Center stats: {errorMsg}
      </div>
    );
  }

  if (!data) {
    return (
      <div className="enterprise-card-brand font-mono text-xs text-[#475569]">
        Loading live Threat Center stats...
      </div>
    );
  }

  const kpis = [
    {
      label: "Total Messages Checked",
      value: data.total_prompts_scanned.toLocaleString(),
      sub: "All prompts scanned live",
      icon: Activity,
      accent: "text-[#1E293B]",
      cardClass: "enterprise-card-brand",
      squircle: "squircle-blue",
    },
    {
      label: "Attacks Blocked",
      value: data.attacks_blocked.toLocaleString(),
      sub: "Hacking tricks stopped",
      icon: ShieldAlert,
      accent: "text-[#E11D48]",
      cardClass: "enterprise-card-threat",
      squircle: "squircle-threat",
    },
    {
      label: "Private Info Protected",
      value: data.pii_leaks_prevented.toLocaleString(),
      sub: "Aadhaar, PAN, cards & keys hidden",
      icon: Lock,
      accent: "text-[#D97706]",
      cardClass: "enterprise-card-warn",
      squircle: "squircle-warn",
    },
    {
      label: "Average Check Speed",
      value: `${data.avg_scan_latency_ms.toFixed(1)} ms`,
      sub: "Time taken per message",
      icon: Timer,
      accent: "text-[#059669]",
      cardClass: "enterprise-card-safe",
      squircle: "squircle-safe",
    },
  ];

  const hasTraffic = data.traffic_series.length > 0;
  const hasAttacks = data.recent_alerts.length > 0;

  return (
    <div className="space-y-5">
      {/* Top Row: 4 KPI Metric Cards with Tinted Squircle Icons */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-4">
        {kpis.map((kpi, idx) => {
          const Icon = kpi.icon;
          return (
            <motion.div
              key={kpi.label}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2, delay: idx * 0.04 }}
              className={kpi.cardClass}
            >
              <div className="flex items-center justify-between gap-3">
                <span className="text-xs font-semibold text-[#475569]">
                  {kpi.label}
                </span>
                <div className={kpi.squircle}>
                  <Icon className="h-5 w-5" strokeWidth={2.4} />
                </div>
              </div>
              <div className={`mt-3 font-mono text-2xl font-bold ${kpi.accent}`}>
                {kpi.value}
              </div>
              <div className="mt-1 text-[11px] text-[#475569]">{kpi.sub}</div>
            </motion.div>
          );
        })}
      </div>

      {/* Middle Row: Safe vs Blocked Traffic + Top Hacker Goals */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <motion.section
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, delay: 0.1 }}
          className="enterprise-card-safe lg:col-span-7"
        >
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E2E8F0] pb-4">
            <div>
              <h2 className="text-sm font-bold text-[#1E293B]">
                Safe Messages vs. Blocked Attacks
              </h2>
              <p className="mt-0.5 text-xs text-[#475569]">
                Shows how many user messages were safe vs. blocked as hacking attempts.
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs">
              <span className="inline-flex items-center gap-1.5 font-semibold text-[#1E293B]">
                <span className="h-2.5 w-2.5 rounded-full bg-[#059669]" />
                Safe Messages
              </span>
              <span className="inline-flex items-center gap-1.5 font-semibold text-[#1E293B]">
                <span className="h-2.5 w-2.5 rounded-full bg-[#E11D48]" />
                Blocked Attacks
              </span>
            </div>
          </div>

          {hasTraffic ? (
            <div className="mt-5 h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={data.traffic_series}
                  margin={{ top: 8, right: 12, left: -12, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis
                    dataKey="time"
                    tick={{ fontSize: 11, fill: "#475569" }}
                    axisLine={{ stroke: "#E2E8F0" }}
                    tickLine={false}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fontSize: 11, fill: "#475569" }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#FFFFFF",
                      border: "1px solid #E2E8F0",
                      borderRadius: "12px",
                      fontSize: "12px",
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="safe"
                    name="Safe Messages"
                    stroke="#059669"
                    fill="#059669"
                    fillOpacity={0.14}
                    strokeWidth={2}
                  />
                  <Area
                    type="monotone"
                    dataKey="blocked"
                    name="Blocked Attacks"
                    stroke="#E11D48"
                    fill="#E11D48"
                    fillOpacity={0.18}
                    strokeWidth={2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="mt-5 flex h-64 flex-col items-center justify-center rounded-xl border border-dashed border-[#E2E8F0] bg-[#F8FAFC] px-6 text-center">
              <div className="squircle-safe">
                <ShieldCheck className="h-5 w-5" strokeWidth={2.4} />
              </div>
              <p className="mt-3 text-sm font-semibold text-[#1E293B]">
                No live traffic recorded yet.
              </p>
              <p className="mt-1 text-xs text-[#475569]">
                Send a message in Live Test Lab to see real-time chart updates here.
              </p>
            </div>
          )}
        </motion.section>

        <motion.section
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, delay: 0.14 }}
          className="enterprise-card-threat lg:col-span-5"
        >
          <div className="border-b border-[#E2E8F0] pb-4">
            <h2 className="text-sm font-bold text-[#1E293B]">
              What Attackers Tried to Do
            </h2>
            <p className="mt-0.5 text-xs text-[#475569]">
              Shows the most common goals behind blocked hacking attempts.
            </p>
          </div>

          {data.top_motives.length > 0 ? (
            <div className="mt-5 space-y-4">
              {data.top_motives.map((item) => (
                <div key={item.motive}>
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#1E293B]">
                      {item.motive}
                    </span>
                    <span className="font-mono text-[#475569]">
                      {item.count} ({item.percentage}%)
                    </span>
                  </div>
                  <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-[#FFF1F2]">
                    <div
                      className="h-full rounded-full bg-[#E11D48]"
                      style={{ width: `${Math.min(item.percentage, 100)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="mt-5 flex h-64 flex-col items-center justify-center rounded-xl border border-dashed border-[#E2E8F0] bg-[#F8FAFC] px-6 text-center">
              <p className="text-xs text-[#475569]">
                No hacker goals recorded yet. Blocked attacks will automatically appear here.
              </p>
            </div>
          )}
        </motion.section>
      </div>

      {/* Bottom Section: Recent High-Risk Red Alerts */}
      <motion.section
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25, delay: 0.18 }}
        className="enterprise-card-brand"
      >
        <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-4">
          <div className="flex items-center gap-3">
            <div className="squircle-threat">
              <ShieldAlert className="h-5 w-5" strokeWidth={2.4} />
            </div>
            <div>
              <h2 className="text-sm font-bold text-[#1E293B]">
                Recent Blocked Attacks
              </h2>
              <p className="text-xs text-[#475569]">
                Click any alert below to open its full investigation report
              </p>
            </div>
          </div>
          {hasAttacks && (
            <Link
              href="/dashboard/forensics"
              className="text-xs font-semibold text-[#2563EB] hover:underline"
            >
              View All Reports
            </Link>
          )}
        </div>

        {hasAttacks ? (
          <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
            {data.recent_alerts.map((alert) => (
              <div
                key={alert.attack_id}
                className="flex flex-col justify-between rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-md bg-[#FFF1F2] px-2 py-0.5 font-mono text-xs font-bold text-[#E11D48]">
                      #{alert.attack_id} · Danger {alert.risk_score}/100
                    </span>
                    <span className="font-mono text-[11px] text-[#475569]">
                      {alert.ist_timestamp}
                    </span>
                  </div>
                  <div className="mt-2 text-xs font-bold text-[#1E293B]">
                    {alert.motive_category} — {alert.client_ip} ({alert.geo_location})
                  </div>
                  <p className="mt-1.5 line-clamp-2 font-mono text-xs text-[#475569]">
                    {alert.prompt}
                  </p>
                </div>
                <div className="mt-4 flex items-center justify-between border-t border-[#E2E8F0] pt-3">
                  <span className="font-mono text-[11px] text-[#475569]">
                    {alert.device_type}
                  </span>
                  <Link
                    href={`/dashboard/forensics?id=${encodeURIComponent(alert.attack_id)}`}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2563EB] hover:underline"
                  >
                    Open Full Report
                    <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="mt-5 flex flex-col items-center justify-center rounded-xl border border-dashed border-[#E2E8F0] bg-[#F8FAFC] px-6 py-10 text-center">
            <div className="squircle-safe">
              <ShieldCheck className="h-5 w-5" strokeWidth={1.75} />
            </div>
            <p className="mt-3 text-sm font-bold text-[#1E293B]">
              No attacks recorded yet. Go to Live Test Lab to test your firewall.
            </p>
            <Link
              href="/dashboard"
              className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#2563EB] px-4 py-2 text-xs font-semibold text-[#FFFFFF] transition-colors hover:bg-[#1D4ED8]"
            >
              <Terminal className="h-3.5 w-3.5" strokeWidth={1.75} />
              Go to Live Test Lab
            </Link>
          </div>
        )}
      </motion.section>
    </div>
  );
}
