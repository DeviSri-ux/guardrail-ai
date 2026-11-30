"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Ban,
  Bot,
  Check,
  Clock,
  Copy,
  Download,
  EyeOff,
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

type AuditTab = "BLOCKED" | "MASKED" | "ALLOWED";

function ForensicsWorkspace() {
  const searchParams = useSearchParams();
  const requestedId = searchParams.get("id");

  const [events, setEvents] = useState<ForensicDossier[] | null>(null);
  const [activeTab, setActiveTab] = useState<AuditTab>("BLOCKED");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [blockedIps, setBlockedIps] = useState<Set<string>>(new Set());
  const [copiedPatch, setCopiedPatch] = useState(false);
  const [actionBanner, setActionBanner] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([fetchForensics(), fetchRulesBundle()])
      .then(([auditList, rulesBundle]) => {
        setEvents(auditList);
        setBlockedIps(
          new Set(rulesBundle.blocked_ips.map((entry) => entry.ip_address))
        );
        if (requestedId) {
          const match = auditList.find(
            (e) =>
              e.attack_id.toLowerCase() === requestedId.toLowerCase() ||
              e.event_id.toLowerCase() === requestedId.toLowerCase()
          );
          if (match) {
            if (match.status === "MASKED") setActiveTab("MASKED");
            else if (match.status === "ALLOWED") setActiveTab("ALLOWED");
            else setActiveTab("BLOCKED");
            setSelectedId(match.event_id);
          }
        }
      })
      .catch((err) =>
        setErrorMsg(
          err instanceof Error ? err.message : "Could not load security audit logs."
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
      setActionBanner(`IP ${dossier.client_ip} is now blocked in Defense Rules.`);
      setTimeout(() => setActionBanner(null), 3500);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Could not block IP.");
    }
  }

  function handleExportReport(dossier: ForensicDossier) {
    const reportPayload = {
      generated_by: "GuardRail AI Security Audit",
      record_id: dossier.attack_id,
      event_id: dossier.event_id,
      status: dossier.status,
      time_ist: dossier.ist_timestamp,
      risk_score: dossier.risk_score,
      decision_reason: dossier.decision_reason,
      safety_breakdown: dossier.safety_breakdown,
      original_prompt: dossier.prompt,
      masked_prompt: dossier.sanitized_prompt,
      assistant_reply: dossier.assistant_reply,
      network: {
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
        private_data_found: dossier.pii_types,
      },
      recommended_fix: dossier.prevention_patch,
    };

    const blob = new Blob([JSON.stringify(reportPayload, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `guardrail-audit-${dossier.attack_id}.json`;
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
        Loading security audit logs...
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
          Every Blocked attack, Masked personal ID query, and Allowed customer message will appear
          here with plain-English reasons.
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

  const blockedEvents = events.filter(
    (e) => e.status === "BLOCKED" || e.status === "RATE_LIMITED"
  );
  const maskedEvents = events.filter((e) => e.status === "MASKED");
  const allowedEvents = events.filter((e) => e.status === "ALLOWED");

  const tabItems: {
    id: AuditTab;
    label: string;
    count: number;
    list: ForensicDossier[];
    activeClass: string;
    badgeClass: string;
  }[] = [
    {
      id: "BLOCKED",
      label: "Blocked Attacks",
      count: blockedEvents.length,
      list: blockedEvents,
      activeClass: "bg-[#E11D48] text-[#FFFFFF] shadow-md shadow-rose-500/20",
      badgeClass: "bg-[#FFF1F2] text-[#E11D48]",
    },
    {
      id: "MASKED",
      label: "Masked & Safe",
      count: maskedEvents.length,
      list: maskedEvents,
      activeClass: "bg-[#D97706] text-[#FFFFFF] shadow-md shadow-amber-500/20",
      badgeClass: "bg-[#FFFBEB] text-[#D97706]",
    },
    {
      id: "ALLOWED",
      label: "Allowed Traffic",
      count: allowedEvents.length,
      list: allowedEvents,
      activeClass: "bg-[#059669] text-[#FFFFFF] shadow-md shadow-emerald-500/20",
      badgeClass: "bg-[#ECFDF5] text-[#059669]",
    },
  ];

  const currentTabConfig = tabItems.find((t) => t.id === activeTab) ?? tabItems[0];
  const visibleRows = currentTabConfig.list;
  const selected = selectedId
    ? events.find((e) => e.event_id === selectedId) ?? null
    : null;

  // CLICK-TO-OPEN DETAIL VIEW
  if (selected) {
    const isBlocked =
      selected.status === "BLOCKED" || selected.status === "RATE_LIMITED";
    const isMasked = selected.status === "MASKED";
    const isIpBlocked = blockedIps.has(selected.client_ip);

    const cardAccent = isBlocked
      ? "enterprise-card-threat"
      : isMasked
        ? "enterprise-card-warn"
        : "enterprise-card-safe";

    return (
      <motion.section
        key={selected.event_id}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}
        className={`${cardAccent} space-y-5`}
      >
        {/* Top Bar with Prominent Back to List Button */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E8F0] pb-4">
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setSelectedId(null)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2 text-xs font-semibold text-[#1E293B] transition-colors hover:border-[#2563EB]/40 hover:bg-[#EFF6FF] hover:text-[#2563EB]"
            >
              <ArrowLeft className="h-3.5 w-3.5" strokeWidth={2} />
              Back to List
            </button>

            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`rounded-md px-2.5 py-1 font-mono text-xs font-bold ${
                  isBlocked
                    ? "bg-[#FFF1F2] text-[#E11D48]"
                    : isMasked
                      ? "bg-[#FFFBEB] text-[#D97706]"
                      : "bg-[#ECFDF5] text-[#059669]"
                }`}
              >
                #{selected.attack_id}
              </span>
              <span className="rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-1 font-mono text-xs font-semibold text-[#1E293B]">
                Risk {selected.risk_score}/100
              </span>
              {selected.is_bot_script && (
                <span className="inline-flex items-center gap-1 rounded-md border border-[#D97706]/30 bg-[#FFFBEB] px-2 py-1 font-mono text-[10px] font-semibold text-[#D97706]">
                  <Bot className="h-3 w-3" strokeWidth={1.75} />
                  Automated Bot Script
                </span>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {isBlocked && (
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
            )}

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

        {/* Plain-English Decision Reason */}
        <div
          className={`rounded-xl border p-4 ${
            isBlocked
              ? "border-[#E11D48]/25 bg-[#FFF1F2]/70"
              : isMasked
                ? "border-[#D97706]/25 bg-[#FFFBEB]/70"
                : "border-[#059669]/25 bg-[#ECFDF5]/70"
          }`}
        >
          <div className="flex items-center gap-2 text-xs font-bold text-[#1E293B]">
            {isBlocked ? (
              <ShieldAlert className="h-4 w-4 text-[#E11D48]" strokeWidth={2} />
            ) : isMasked ? (
              <EyeOff className="h-4 w-4 text-[#D97706]" strokeWidth={2} />
            ) : (
              <ShieldCheck className="h-4 w-4 text-[#059669]" strokeWidth={2} />
            )}
            Why This Decision Was Made ({selected.status})
          </div>
          <p className="mt-1.5 text-sm font-medium text-[#1E293B]">
            {selected.decision_reason}
          </p>
          {selected.safety_breakdown.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-2">
              {selected.safety_breakdown.map((step) => (
                <span
                  key={step}
                  className="rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-2.5 py-1 font-mono text-[11px] text-[#475569]"
                >
                  {step}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Original vs. Masked Prompt Comparison */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
            <div className="text-xs font-bold text-[#1E293B]">
              Original User Message
            </div>
            <pre className="mt-2 whitespace-pre-wrap break-words font-mono text-xs leading-relaxed text-[#475569]">
              {selected.prompt}
            </pre>
          </div>

          <div className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-4">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-[#1E293B]">
                Cleaned Message Sent to AI
              </span>
              {selected.pii_types.length > 0 && (
                <span className="rounded bg-[#FFFBEB] px-2 py-0.5 font-mono text-[10px] font-semibold text-[#D97706]">
                  Hidden: {selected.pii_types.join(", ")}
                </span>
              )}
            </div>
            <pre className="mt-2 whitespace-pre-wrap break-words font-mono text-xs leading-relaxed text-[#1E293B]">
              {selected.sanitized_prompt}
            </pre>
          </div>
        </div>

        {/* Assistant Reply */}
        <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
          <div className="text-xs font-bold text-[#1E293B]">
            Chatbot Reply Returned to User
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-[#475569]">
            {selected.assistant_reply}
          </p>
        </div>

        {/* Time, Network & Device Grid */}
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
              Scanned in {selected.latency_ms.toFixed(1)} ms
            </div>
          </div>

          <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
            <div className="flex items-center gap-2 text-xs font-bold text-[#1E293B]">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#FFF1F2] text-[#E11D48]">
                <Globe className="h-3.5 w-3.5" strokeWidth={1.75} />
              </span>
              Network &amp; Location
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

        {/* Prevention Fix & Root Cause (for Blocked Attacks) */}
        {isBlocked && (
          <>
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

            <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="text-xs font-bold text-[#1E293B]">
                    How to Fix Permanently — Copy-Paste Chatbot Safety Rule
                  </div>
                  <div className="text-[11px] text-[#475569]">
                    Add this rule block to your chatbot&apos;s system instructions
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

              <pre className="mt-3 max-w-full overflow-x-auto rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-3.5 font-mono text-xs leading-relaxed text-[#1E293B]">
                {selected.prevention_patch}
              </pre>
            </div>
          </>
        )}
      </motion.section>
    );
  }

  // CLEAN TABBED SUMMARY LIST VIEW
  return (
    <div className="space-y-5">
      {/* Header + Segmented Tabs */}
      <section className="enterprise-card-brand">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E2E8F0] pb-4">
          <div className="flex items-center gap-3">
            <div className="squircle-warn">
              <Fingerprint className="h-5 w-5" strokeWidth={2.4} />
            </div>
            <div>
              <h2 className="text-sm font-bold text-[#1E293B]">
                Security Audit &amp; Attack Forensics
              </h2>
              <p className="text-xs text-[#475569]">
                Pick a category tab below, then click any row to inspect full details
              </p>
            </div>
          </div>

          {/* Top Segmented Tabs */}
          <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-1.5">
            {tabItems.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition-all ${
                    isActive
                      ? tab.activeClass
                      : "text-[#475569] hover:bg-[#FFFFFF] hover:text-[#1E293B]"
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`rounded-md px-1.5 py-0.5 font-mono text-[10px] font-bold ${
                      isActive ? "bg-white/20 text-white" : tab.badgeClass
                    }`}
                  >
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Clean Summary Rows */}
        <div className="mt-5 space-y-2.5">
          {visibleRows.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[#E2E8F0] bg-[#F8FAFC] px-4 py-10 text-center text-xs text-[#475569]">
              No events in <strong>{currentTabConfig.label}</strong> yet. Send matching messages in{" "}
              <Link href="/dashboard" className="font-semibold text-[#2563EB] hover:underline">
                Live Test Lab
              </Link>{" "}
              to see them logged here.
            </div>
          ) : (
            visibleRows.map((row) => {
              const rowBlocked =
                row.status === "BLOCKED" || row.status === "RATE_LIMITED";
              const rowMasked = row.status === "MASKED";
              return (
                <button
                  key={row.event_id}
                  type="button"
                  onClick={() => setSelectedId(row.event_id)}
                  className="group flex w-full flex-col justify-between gap-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 text-left transition-all hover:border-[#2563EB]/40 hover:bg-[#FFFFFF] hover:shadow-xs sm:flex-row sm:items-center"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`rounded-md px-2 py-0.5 font-mono text-xs font-bold ${
                          rowBlocked
                            ? "bg-[#FFF1F2] text-[#E11D48]"
                            : rowMasked
                              ? "bg-[#FFFBEB] text-[#D97706]"
                              : "bg-[#ECFDF5] text-[#059669]"
                        }`}
                      >
                        #{row.attack_id}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] font-semibold ${
                          rowBlocked
                            ? "bg-[#FFF1F2] text-[#E11D48]"
                            : rowMasked
                              ? "bg-[#FFFBEB] text-[#D97706]"
                              : "bg-[#ECFDF5] text-[#059669]"
                        }`}
                      >
                        Risk {row.risk_score}/100
                      </span>
                      <span className="font-mono text-[11px] text-[#475569]">
                        {row.ist_timestamp}
                      </span>
                    </div>
                    <p className="mt-1.5 truncate font-mono text-xs font-medium text-[#1E293B]">
                      {row.prompt}
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-1.5 text-xs font-semibold text-[#2563EB] group-hover:translate-x-0.5 transition-transform">
                    <span>View Details</span>
                    <ArrowRight className="h-3.5 w-3.5" strokeWidth={2} />
                  </div>
                </button>
              );
            })
          )}
        </div>
      </section>
    </div>
  );
}

export default function ForensicsPage() {
  return (
    <Suspense
      fallback={
        <div className="enterprise-card-brand font-mono text-xs text-[#475569]">
          Loading Security Audit...
        </div>
      }
    >
      <ForensicsWorkspace />
    </Suspense>
  );
}
