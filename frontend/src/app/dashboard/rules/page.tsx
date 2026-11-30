"use client";

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  Ban,
  Check,
  Copy,
  Key,
  Plus,
  Shield,
  Trash2,
  Unlock,
} from "lucide-react";
import {
  API_BASE_URL,
  addCustomSignature,
  blockIpAddress,
  fetchRulesBundle,
  generateApiKey,
  removeCustomSignature,
  revokeApiKey,
  unblockIpAddress,
  updateFirewallRules,
} from "@/lib/api";
import type { ApiKeyEntry, BlockedIpEntry, FirewallRules } from "@/lib/types";

const POLICY_ITEMS: {
  key: keyof Omit<FirewallRules, "custom_signatures">;
  title: string;
  description: string;
}[] = [
  {
    key: "block_prompt_injection",
    title: "Block Rule-Breaking Tricks",
    description:
      "Stops hackers from telling your chatbot to ignore company safety rules or reveal secret instructions.",
  },
  {
    key: "auto_mask_pii",
    title: "Hide Aadhaar, PAN, Cards & API Keys",
    description:
      "Automatically hides sensitive customer IDs, bank card numbers, and passwords before reaching the AI.",
  },
  {
    key: "safe_reply_output_guard",
    title: "Check Chatbot Replies Before Sending",
    description:
      "Scans every AI answer and hides leaked database names or secret keys with [REDACTED BY GUARDRAIL].",
  },
  {
    key: "auto_kill_switch",
    title: "Auto-Block Repeat Attackers",
    description:
      "Automatically locks any IP address for 15 minutes if it sends 5 or more attack attempts in 60 seconds.",
  },
];

export default function DefenseRulesPage() {
  const [rules, setRules] = useState<FirewallRules | null>(null);
  const [blockedIps, setBlockedIps] = useState<BlockedIpEntry[]>([]);
  const [apiKeys, setApiKeys] = useState<ApiKeyEntry[]>([]);
  const [newSignature, setNewSignature] = useState("");
  const [newIp, setNewIp] = useState("");
  const [keyLabel, setKeyLabel] = useState("Retail Banking Chatbot");
  const [freshKey, setFreshKey] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState(false);
  const [copiedSnippet, setCopiedSnippet] = useState<"curl" | "python" | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  async function reload() {
    const bundle = await fetchRulesBundle();
    setRules(bundle.rules);
    setBlockedIps(bundle.blocked_ips);
    setApiKeys(bundle.api_keys);
  }

  useEffect(() => {
    reload().catch((err) =>
      setErrorMsg(err instanceof Error ? err.message : "Could not load settings.")
    );
  }, []);

  async function togglePolicy(key: keyof Omit<FirewallRules, "custom_signatures">) {
    if (!rules) return;
    const updated = await updateFirewallRules({ [key]: !rules[key] });
    setRules(updated);
  }

  async function handleAddSignature(e: React.FormEvent) {
    e.preventDefault();
    if (!newSignature.trim()) return;
    const updated = await addCustomSignature(newSignature.trim());
    setRules(updated);
    setNewSignature("");
  }

  async function handleRemoveSignature(pattern: string) {
    const updated = await removeCustomSignature(pattern);
    setRules(updated);
  }

  async function handleBlockIp(e: React.FormEvent) {
    e.preventDefault();
    if (!newIp.trim()) return;
    await blockIpAddress(newIp.trim(), "Blocked manually from Defense Rules", "MANUAL");
    setNewIp("");
    await reload();
  }

  async function handleUnblockIp(ip: string) {
    await unblockIpAddress(ip);
    await reload();
  }

  async function handleGenerateKey(e: React.FormEvent) {
    e.preventDefault();
    const created = await generateApiKey(keyLabel.trim() || "Company Chatbot");
    setFreshKey(created.key_preview ?? created.key_masked);
    await reload();
  }

  async function handleRevokeKey(id: string) {
    await revokeApiKey(id);
    await reload();
  }

  async function copyText(text: string, onDone: () => void) {
    try {
      await navigator.clipboard.writeText(text);
      onDone();
    } catch {
      // clipboard unavailable
    }
  }

  const activeSampleKey = freshKey || "gr_live_your_generated_api_key";
  const snippetOrigin =
    API_BASE_URL ||
    (typeof window !== "undefined"
      ? window.location.origin
      : "https://your-guardrail-app.vercel.app");
  const curlSnippet = `curl -X POST ${snippetOrigin}/api/v1/scan \\
  -H "Content-Type: application/json" \\
  -H "X-GuardRail-Key: ${activeSampleKey}" \\
  -d '{"prompt": "Check loan eligibility for salaried customer"}'`;

  const pythonSnippet = `import requests

resp = requests.post(
    "${snippetOrigin}/api/v1/scan",
    headers={"X-GuardRail-Key": "${activeSampleKey}"},
    json={"prompt": user_message},
    timeout=5,
)
decision = resp.json()
if decision["status"] != "ALLOWED":
    raise PermissionError(f"Blocked: {decision['attack_id']}")`;

  if (errorMsg) {
    return (
      <div className="enterprise-card-threat text-sm text-[#E11D48]">
        {errorMsg}
      </div>
    );
  }

  if (!rules) {
    return (
      <div className="enterprise-card-brand font-mono text-xs text-[#475569]">
        Loading Defense Rules...
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Section 1: Firewall Policy Toggles */}
      <motion.section
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}
        className="enterprise-card-safe"
      >
        <div className="flex items-center gap-3 border-b border-[#E2E8F0] pb-4">
          <div className="squircle-safe">
            <Shield className="h-5 w-5" strokeWidth={2.4} />
          </div>
          <div>
            <h2 className="text-sm font-bold text-[#1E293B]">
              Firewall Safety Switches
            </h2>
            <p className="text-xs text-[#475569]">
              Turn protections on or off — changes take effect right away
            </p>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
          {POLICY_ITEMS.map((item) => {
            const enabled = rules[item.key];
            return (
              <div
                key={item.key}
                className="flex items-start justify-between gap-4 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-[#1E293B]">
                      {item.title}
                    </span>
                    <span
                      className={`rounded-md px-1.5 py-0.5 font-mono text-[10px] font-semibold ${
                        enabled
                          ? "bg-[#ECFDF5] text-[#059669]"
                          : "bg-[#E2E8F0] text-[#475569]"
                      }`}
                    >
                      {enabled ? "ON" : "OFF"}
                    </span>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-[#475569]">
                    {item.description}
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={enabled}
                  onClick={() => void togglePolicy(item.key)}
                  className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${
                    enabled ? "bg-[#059669]" : "bg-[#CBD5E1]"
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-[#FFFFFF] transition-transform ${
                      enabled ? "translate-x-6" : "translate-x-1"
                    }`}
                  />
                </button>
              </div>
            );
          })}
        </div>
      </motion.section>

      {/* Section 2: Blocked IPs & Custom Signatures */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <motion.section
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, delay: 0.05 }}
          className="enterprise-card-threat lg:col-span-6"
        >
          <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-4">
            <div className="flex items-center gap-3">
              <div className="squircle-threat">
                <Ban className="h-5 w-5" strokeWidth={2.4} />
              </div>
              <div>
                <h2 className="text-sm font-bold text-[#1E293B]">
                  Blocked IP Addresses
                </h2>
                <p className="text-xs text-[#475569]">
                  Visitors blocked manually or caught by the auto-blocker
                </p>
              </div>
            </div>
            <span className="font-mono text-xs text-[#475569]">
              {blockedIps.length} blocked
            </span>
          </div>

          <form onSubmit={handleBlockIp} className="mt-4 flex flex-col gap-2 sm:flex-row">
            <input
              type="text"
              value={newIp}
              onChange={(e) => setNewIp(e.target.value)}
              placeholder="Type an IP address to block (e.g. 203.0.113.42)"
              className="min-w-0 flex-1 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 font-mono text-xs text-[#1E293B] placeholder:text-[#475569] focus:border-[#2563EB] focus:bg-[#FFFFFF] focus:outline-none"
            />
            <button
              type="submit"
              className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[#2563EB] px-3.5 py-2 text-xs font-semibold text-[#FFFFFF] transition-colors hover:bg-[#1D4ED8]"
            >
              <Plus className="h-3.5 w-3.5" strokeWidth={1.75} />
              Block IP
            </button>
          </form>

          <div className="mt-4 space-y-2.5">
            {blockedIps.length === 0 ? (
              <p className="rounded-xl border border-dashed border-[#E2E8F0] bg-[#F8FAFC] p-4 text-center text-xs text-[#475569]">
                No IPs blocked yet. You can block an attacker&apos;s IP from Attack Forensics or add one above.
              </p>
            ) : (
              blockedIps.map((entry) => (
                <div
                  key={`${entry.ip_address}-${entry.source}`}
                  className="flex items-center justify-between gap-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2.5"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-[#1E293B]">
                        {entry.ip_address}
                      </span>
                      <span className="rounded-md bg-[#FFF1F2] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[#E11D48]">
                        {entry.source === "AUTO_KILL_SWITCH" ? "AUTO-BLOCKED" : entry.source}
                      </span>
                    </div>
                    <div className="mt-0.5 text-[11px] text-[#475569]">
                      {entry.reason}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => void handleUnblockIp(entry.ip_address)}
                    className="inline-flex items-center gap-1 rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] px-2.5 py-1.5 text-xs font-medium text-[#1E293B] hover:border-[#2563EB]/40 hover:bg-[#EFF6FF]"
                  >
                    <Unlock className="h-3 w-3 text-[#2563EB]" strokeWidth={1.75} />
                    Unblock
                  </button>
                </div>
              ))
            )}
          </div>
        </motion.section>

        <motion.section
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, delay: 0.08 }}
          className="enterprise-card-warn lg:col-span-6"
        >
          <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-4">
            <div className="flex items-center gap-3">
              <div className="squircle-warn">
                <Shield className="h-5 w-5" strokeWidth={2.4} />
              </div>
              <div>
                <h2 className="text-sm font-bold text-[#1E293B]">
                  Custom Blocked Phrases
                </h2>
                <p className="text-xs text-[#475569]">
                  Any message containing these phrases will be blocked immediately
                </p>
              </div>
            </div>
            <span className="font-mono text-xs text-[#475569]">
              {rules.custom_signatures.length} active
            </span>
          </div>

          <form onSubmit={handleAddSignature} className="mt-4 flex flex-col gap-2 sm:flex-row">
            <input
              type="text"
              value={newSignature}
              onChange={(e) => setNewSignature(e.target.value)}
              placeholder="Add a phrase to block (e.g. transfer without otp)"
              className="min-w-0 flex-1 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 font-mono text-xs text-[#1E293B] placeholder:text-[#475569] focus:border-[#2563EB] focus:bg-[#FFFFFF] focus:outline-none"
            />
            <button
              type="submit"
              className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[#2563EB] px-3.5 py-2 text-xs font-semibold text-[#FFFFFF] transition-colors hover:bg-[#1D4ED8]"
            >
              <Plus className="h-3.5 w-3.5" strokeWidth={1.75} />
              Add Phrase
            </button>
          </form>

          <div className="mt-4 flex flex-wrap gap-2">
            {rules.custom_signatures.map((sig) => (
              <span
                key={sig}
                className="inline-flex items-center gap-2 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-1.5 font-mono text-xs text-[#1E293B]"
              >
                {sig}
                <button
                  type="button"
                  onClick={() => void handleRemoveSignature(sig)}
                  aria-label={`Remove ${sig}`}
                  className="text-[#475569] hover:text-[#E11D48]"
                >
                  <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                </button>
              </span>
            ))}
          </div>
        </motion.section>
      </div>

      {/* Section 3: Enterprise API Key Generator & Integration */}
      <motion.section
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25, delay: 0.12 }}
        className="enterprise-card-brand"
      >
        <div className="flex items-center gap-3 border-b border-[#E2E8F0] pb-4">
          <div className="squircle-blue">
            <Key className="h-5 w-5" strokeWidth={2.4} />
          </div>
          <div>
            <h2 className="text-sm font-bold text-[#1E293B]">
              Connect Your Company Chatbot (API Keys)
            </h2>
            <p className="text-xs text-[#475569]">
              Create a `gr_live_...` API key and paste the snippet below into your chatbot server
            </p>
          </div>
        </div>

        <form
          onSubmit={handleGenerateKey}
          className="mt-4 flex flex-col gap-2.5 sm:flex-row"
        >
          <input
            type="text"
            value={keyLabel}
            onChange={(e) => setKeyLabel(e.target.value)}
            placeholder="Chatbot name (e.g. Wealth Support Bot)"
            className="flex-1 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2 text-xs text-[#1E293B] focus:border-[#2563EB] focus:bg-[#FFFFFF] focus:outline-none"
          />
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#2563EB] px-4 py-2 text-xs font-semibold text-[#FFFFFF] transition-colors hover:bg-[#1D4ED8]"
          >
            <Plus className="h-3.5 w-3.5" strokeWidth={1.75} />
            Create API Key
          </button>
        </form>

        {freshKey && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#059669]/30 bg-[#ECFDF5] p-3.5">
            <div>
              <div className="text-xs font-bold text-[#059669]">
                New API Key Ready — Copy and save it safely
              </div>
              <div className="mt-1 font-mono text-xs text-[#1E293B]">
                {freshKey}
              </div>
            </div>
            <button
              type="button"
              onClick={() =>
                void copyText(freshKey, () => {
                  setCopiedKey(true);
                  setTimeout(() => setCopiedKey(false), 1800);
                })
              }
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#2563EB] px-3 py-1.5 text-xs font-semibold text-[#FFFFFF] hover:bg-[#1D4ED8]"
            >
              {copiedKey ? (
                <Check className="h-3.5 w-3.5" strokeWidth={1.75} />
              ) : (
                <Copy className="h-3.5 w-3.5" strokeWidth={1.75} />
              )}
              {copiedKey ? "Copied" : "Copy Key"}
            </button>
          </div>
        )}

        <div className="mt-4 space-y-2">
          {apiKeys.length === 0 ? (
            <p className="rounded-xl border border-dashed border-[#E2E8F0] bg-[#F8FAFC] p-4 text-center text-xs text-[#475569]">
              No API keys created yet. Click &quot;Create API Key&quot; above to generate your first live key.
            </p>
          ) : (
            apiKeys.map((key) => (
              <div
                key={key.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2.5"
              >
                <div>
                  <div className="text-xs font-bold text-[#1E293B]">
                    {key.label}
                  </div>
                  <div className="mt-0.5 font-mono text-[11px] text-[#475569]">
                    {key.key_masked} · Created {key.created_at_ist}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => void handleRevokeKey(key.id)}
                  className="inline-flex items-center gap-1 rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] px-2.5 py-1.5 text-xs font-medium text-[#E11D48] hover:bg-[#FFF1F2]"
                >
                  <Trash2 className="h-3 w-3" strokeWidth={1.75} />
                  Delete Key
                </button>
              </div>
            ))
          )}
        </div>

        {/* Code Snippets */}
        <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs font-bold text-[#1E293B]">
                Test from Terminal (cURL)
              </span>
              <button
                type="button"
                onClick={() =>
                  void copyText(curlSnippet, () => {
                    setCopiedSnippet("curl");
                    setTimeout(() => setCopiedSnippet(null), 1600);
                  })
                }
                className="inline-flex items-center gap-1 text-xs font-medium text-[#2563EB] hover:underline"
              >
                {copiedSnippet === "curl" ? (
                  <Check className="h-3.5 w-3.5 text-[#059669]" strokeWidth={1.75} />
                ) : (
                  <Copy className="h-3.5 w-3.5" strokeWidth={1.75} />
                )}
                {copiedSnippet === "curl" ? "Copied" : "Copy"}
              </button>
            </div>
            <pre className="mt-3 max-w-full overflow-x-auto rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-3 font-mono text-[11px] leading-relaxed text-[#1E293B]">
              {curlSnippet}
            </pre>
          </div>

          <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs font-bold text-[#1E293B]">
                Python Chatbot Example
              </span>
              <button
                type="button"
                onClick={() =>
                  void copyText(pythonSnippet, () => {
                    setCopiedSnippet("python");
                    setTimeout(() => setCopiedSnippet(null), 1600);
                  })
                }
                className="inline-flex items-center gap-1 text-xs font-medium text-[#2563EB] hover:underline"
              >
                {copiedSnippet === "python" ? (
                  <Check className="h-3.5 w-3.5 text-[#059669]" strokeWidth={1.75} />
                ) : (
                  <Copy className="h-3.5 w-3.5" strokeWidth={1.75} />
                )}
                {copiedSnippet === "python" ? "Copied" : "Copy"}
              </button>
            </div>
            <pre className="mt-3 max-w-full overflow-x-auto rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-3 font-mono text-[11px] leading-relaxed text-[#1E293B]">
              {pythonSnippet}
            </pre>
          </div>
        </div>
      </motion.section>
    </div>
  );
}
