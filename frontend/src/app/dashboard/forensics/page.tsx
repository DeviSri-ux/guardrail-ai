"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import {
  Ban,
  Bot,
  Check,
  Clock,
  Copy,
  Download,
  Fingerprint,
  Globe,
  Laptop,
  ShieldAlert,
  ShieldCheck,
  Terminal,
  Wrench,
} from "lucide-react";
import { blockIpAddress, fetchForensics, fetchRulesBundle } from "@/lib/api";
import type { ForensicDossier } from "@/lib/types";

function ForensicsWorkspace() {
  const searchParams = useSearchParams();
  const requestedId = searchParams.get("id");

  const [events, setEvents] = useState<ForensicDossier[] | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [blockedIps, setBlockedIps] = useState<Set<string>>(new Set());
  const [copiedPatch, setCopiedPatch] = useState(false);
  const [actionBanner, setActionBanner] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([fetchForensics(), fetchRulesBundle()])
      .then(([forensicList, rulesBundle]) => {
        setEvents(forensicList);
        setBlockedIps(
          new Set(rulesBundle.blocked_ips.map((entry) => entry.ip_address))
        );
        if (requestedId) {
          const match = forensicList.find(
            (e) => e.attack_id.toLowerCase() === requestedId.toLowerCase()
          );
          if (match) {
            setSelectedId(match.attack_id);
            return;
          }
        }
        if (forensicList.length > 0) {
          setSelectedId(forensicList[0].attack_id);
        }
      })
      .catch((err) =>
        setErrorMsg(
          err instanceof Error ? err.message : "Could not load attack reports."
        )
      );
  }, [requestedId]);

  async function handleCopyPatch(patch: string) {
    try {
      await navigator.clipboard.writeText(patch);
      setCopiedPatch(true);
      setTimeout(() => setCopiedPatch(false), 1800);
    } catch {
      setCopiedPatch(false);
    }
  }

  async function handleBlockIp(dossier: ForensicDossier) {
    try {
      await blockIpAddress(
        dossier.client_ip,
        `Blocked from Attack Report #${dossier.attack_id} (${dossier.motive_category})`,
        "FORENSICS"
      );
      setBlockedIps((prev) => {
        const next = new Set(prev);
        next.add(dossier.client_ip);
        return next;
      });
      setActionBanner(
        `IP ${dossier.client_ip} is now blocked in Defense Rules.`
      );
      setTimeout(() => setActionBanner(null), 3500);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Could not block IP.");
    }
  }

  function handleExportReport(dossier: ForensicDossier) {
    const reportPayload = {
      generated_by: "GuardRail AI Security Report",
      attack_id: dossier.attack_id,
      time_ist: dossier.ist_timestamp,
      danger_score: dossier.risk_score,
      attacker_network: {
        ip_address: dossier.client_ip,
        location: dossier.geo_location,
        network_provider: dossier.isp,
      },
      device_info: {
        user_agent: dossier.user_agent,
        operating_system: dossier.os,
        browser: dossier.browser,
        device_type: dossier.device_type,
        automated_bot_detected: dossier.is_bot_script,
      },
      investigation: {
        goal_category: dossier.motive_category,
        what_attacker_wanted: dossier.hacker_motive,
        why_it_happened: dossier.root_cause,
        checks_triggered: dossier.triggered_layers,
        private_data_found: dossier.pii_types,
      },
      recommended_fix: dossier.prevention_patch,
      blocked_message: dossier.prompt,
    };

    const blob = new Blob([JSON.stringify(reportPayload, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `guardrail-report-${dossier.attack_id}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  if (errorMsg) {
    return (
      <div className="enterprise-card-threat text-sm text-[#E11D48]">
        {errorMsg}
      </div>
    );
  }

  if (events === null) {
    return (
      <div className="enterprise-card-brand font-mono text-xs text-[#475569]">
        Loading attack reports...
      </div>
    );
  }

  if (events.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="enterprise-card-safe flex flex-col items-center justify-center py-16 text-center"
      >
        <div className="squircle-safe">
          <ShieldCheck className="h-5 w-5" strokeWidth={2.4} />
        </div>
        <h2 className="mt-4 font-display text-lg font-bold text-[#1E293B]">
          No attacks recorded yet. Go to Live Test Lab to test your firewall.
        </h2>
        <p className="mt-1.5 max-w-md text-xs text-[#475569]">
          Whenever someone sends a rule-breaking trick or leaks Aadhaar, PAN, or card numbers,
          a full report with IP, time, and fix will appear right here.
        </p>
        <Link
          href="/dashboard"
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#2563EB] px-4 py-2.5 text-xs font-semibold text-[#FFFFFF] transition-colors hover:bg-[#1D4ED8]"
        >
          <Terminal className="h-3.5 w-3.5" strokeWidth={1.75} />
          Go to Live Test Lab
        </Link>
      </motion.div>
    );
  }

  const selected =
    events.find((e) => e.attack_id === selectedId) ?? events[0];
  const isIpBlocked = blockedIps.has(selected.client_ip);

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
      {/* Master List: Blocked Threat Events */}
      <aside className="enterprise-card-warn flex max-h-72 flex-col lg:col-span-4 lg:max-h-[calc(100vh-8.5rem)]">
        <div className="flex items-center gap-3 border-b border-[#E2E8F0] pb-4">
          <div className="squircle-warn">
            <Fingerprint className="h-5 w-5" strokeWidth={2.4} />
          </div>
          <div>
            <h2 className="text-sm font-bold text-[#1E293B]">
              Blocked Attacks
            </h2>
            <p className="text-xs text-[#475569]">
              {events.length} real attack{events.length === 1 ? "" : "s"} caught and saved
            </p>
          </div>
        </div>

        <div className="mt-4 flex-1 space-y-2.5 overflow-y-auto pr-1">
          {events.map((ev) => {
            const active = ev.attack_id === selected.attack_id;
            return (
              <button
                key={ev.attack_id}
                type="button"
                onClick={() => setSelectedId(ev.attack_id)}
                className={`w-full rounded-xl border p-3.5 text-left transition-colors ${
                  active
                    ? "border-[#2563EB] bg-[#2563EB] text-[#FFFFFF]"
                    : "border-[#E2E8F0] bg-[#F8FAFC] text-[#1E293B] hover:border-[#2563EB]/40 hover:bg-[#EFF6FF]/40"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span
                    className={`font-mono text-xs font-bold ${
                      active ? "text-[#FFFFFF]" : "text-[#E11D48]"
                    }`}
                  >
                    #{ev.attack_id}
                  </span>
                  <span
                    className={`font-mono text-[10px] ${
                      active ? "text-[#DBEAFE]" : "text-[#475569]"
                    }`}
                  >
                    Danger {ev.risk_score}/100
                  </span>
                </div>
                <div className="mt-1.5 text-xs font-semibold">
                  {ev.motive_category}
                </div>
                <div
                  className={`mt-1 truncate font-mono text-[11px] ${
                    active ? "text-[#DBEAFE]" : "text-[#475569]"
                  }`}
                >
                  {ev.client_ip} · {ev.ist_time}
                </div>
              </button>
            );
          })}
        </div>
      </aside>

      {/* Detail Panel: Forensic Dossier Card */}
      <motion.section
        key={selected.attack_id}
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}
        className="enterprise-card-threat space-y-5 lg:col-span-8"
      >
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E2E8F0] pb-4">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="rounded-md bg-[#FFF1F2] px-2.5 py-1 font-mono text-xs font-bold text-[#E11D48]">
                #{selected.attack_id}
              </span>
              <span className="font-mono text-xs font-bold text-[#1E293B]">
                DANGER SCORE {selected.risk_score}/100
              </span>
              {selected.is_bot_script && (
                <span className="inline-flex items-center gap-1 rounded-md border border-[#D97706]/30 bg-[#FFFBEB] px-2 py-0.5 font-mono text-[10px] font-semibold text-[#D97706]">
                  <Bot className="h-3 w-3" strokeWidth={1.75} />
                  Automated Bot Script
                </span>
              )}
            </div>
            <h2 className="mt-2 font-display text-lg font-bold text-[#1E293B]">
              Attack Report — {selected.motive_category}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={isIpBlocked}
              onClick={() => void handleBlockIp(selected)}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors ${
                isIpBlocked
                  ? "border border-[#E2E8F0] bg-[#F8FAFC] text-[#475569]"
                  : "bg-[#E11D48] text-[#FFFFFF] hover:opacity-90"
              }`}
            >
              <Ban className="h-3.5 w-3.5" strokeWidth={1.75} />
              {isIpBlocked ? "IP Blocked" : "Block This IP"}
            </button>

            <button
              type="button"
              onClick={() => handleExportReport(selected)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] px-3.5 py-2 text-xs font-semibold text-[#1E293B] transition-colors hover:border-[#2563EB]/40 hover:bg-[#EFF6FF]/40"
            >
              <Download className="h-3.5 w-3.5 text-[#2563EB]" strokeWidth={1.75} />
              Download Report
            </button>
          </div>
        </div>

        {actionBanner && (
          <div className="rounded-xl border border-[#059669]/30 bg-[#ECFDF5] px-4 py-2.5 text-xs font-medium text-[#059669]">
            {actionBanner}
          </div>
        )}

        {/* Timing, Network & Device Grid */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
            <div className="flex items-center gap-2 text-xs font-bold text-[#1E293B]">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#EFF6FF] text-[#2563EB]">
                <Clock className="h-3.5 w-3.5" strokeWidth={1.75} />
              </span>
              Exact Time (IST)
            </div>
            <div className="mt-2.5 font-mono text-xs font-bold text-[#1E293B]">
              {selected.ist_date}
            </div>
            <div className="mt-0.5 font-mono text-xs text-[#475569]">
              {selected.ist_time}
            </div>
            <div className="mt-2 font-mono text-[11px] text-[#475569]">
              Stopped in {selected.latency_ms.toFixed(1)} ms
            </div>
          </div>

          <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
            <div className="flex items-center gap-2 text-xs font-bold text-[#1E293B]">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#FFF1F2] text-[#E11D48]">
                <Globe className="h-3.5 w-3.5" strokeWidth={1.75} />
              </span>
              Where It Came From
            </div>
            <div className="mt-2.5 font-mono text-xs font-bold text-[#1E293B]">
              {selected.client_ip}
            </div>
            <div className="mt-0.5 text-xs text-[#475569]">
              {selected.geo_location}
            </div>
            <div className="mt-1 font-mono text-[11px] text-[#475569]">
              {selected.isp}
            </div>
          </div>

          <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
            <div className="flex items-center gap-2 text-xs font-bold text-[#1E293B]">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#FFFBEB] text-[#D97706]">
                <Laptop className="h-3.5 w-3.5" strokeWidth={1.75} />
              </span>
              Device &amp; Browser
            </div>
            <div className="mt-2.5 text-xs font-bold text-[#1E293B]">
              {selected.os} · {selected.browser}
            </div>
            <div className="mt-0.5 text-xs text-[#475569]">
              {selected.device_type}
            </div>
            <div className="mt-1 truncate font-mono text-[10px] text-[#475569]">
              Agent: {selected.user_agent}
            </div>
          </div>
        </div>

        {/* Intercepted Prompt */}
        <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold text-[#1E293B]">
              Exact Message That Was Blocked
            </span>
            <span className="font-mono text-[11px] font-semibold text-[#E11D48]">
              {selected.triggered_layers.join(" · ")}
            </span>
          </div>
          <pre className="mt-2 whitespace-pre-wrap break-words font-mono text-xs leading-relaxed text-[#1E293B]">
            {selected.prompt}
          </pre>
        </div>

        {/* Plain-English Motive & Root Cause */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-4">
            <div className="flex items-center gap-2 text-xs font-bold text-[#1E293B]">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#FFF1F2] text-[#E11D48]">
                <ShieldAlert className="h-3.5 w-3.5" strokeWidth={1.75} />
              </span>
              What Did the Attacker Want?
            </div>
            <p className="mt-2.5 text-xs leading-relaxed text-[#475569]">
              {selected.hacker_motive}
            </p>
          </div>

          <div className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-4">
            <div className="flex items-center gap-2 text-xs font-bold text-[#1E293B]">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#FFFBEB] text-[#D97706]">
                <Wrench className="h-3.5 w-3.5" strokeWidth={1.75} />
              </span>
              Why Did This Happen?
            </div>
            <p className="mt-2.5 text-xs leading-relaxed text-[#475569]">
              {selected.root_cause}
            </p>
          </div>
        </div>

        {/* Actionable Prevention Fix */}
        <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="text-xs font-bold text-[#1E293B]">
                How to Fix Permanently — Copy-Paste Chatbot Safety Rule
              </div>
              <div className="text-[11px] text-[#475569]">
                Add this rule block to your chatbot&apos;s system instructions to prevent this trick
              </div>
            </div>
            <button
              type="button"
              onClick={() => void handleCopyPatch(selected.prevention_patch)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#2563EB] px-3 py-1.5 text-xs font-semibold text-[#FFFFFF] transition-colors hover:bg-[#1D4ED8]"
            >
              {copiedPatch ? (
                <>
                  <Check className="h-3.5 w-3.5" strokeWidth={1.75} />
                  Copied Fix
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" strokeWidth={1.75} />
                  Copy Fix
                </>
              )}
            </button>
          </div>

          <pre className="mt-3 overflow-x-auto rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-3.5 font-mono text-xs leading-relaxed text-[#1E293B]">
            {selected.prevention_patch}
          </pre>
        </div>
      </motion.section>
    </div>
  );
}

export default function ForensicsPage() {
  return (
    <Suspense
      fallback={
        <div className="enterprise-card-brand font-mono text-xs text-[#475569]">
          Loading Attack Forensics...
        </div>
      }
    >
      <ForensicsWorkspace />
    </Suspense>
  );
}
