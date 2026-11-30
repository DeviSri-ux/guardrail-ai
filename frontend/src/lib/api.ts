import type {
  AnalyticsResponse,
  ApiKeyEntry,
  BlockedIpEntry,
  FirewallRules,
  ForensicDossier,
  RulesBundleResponse,
  ScanResponse,
} from "./types";

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") || "http://localhost:8000";

async function parseJsonOrThrow<T>(res: Response): Promise<T> {
  if (!res.ok && res.status !== 429) {
    const text = await res.text().catch(() => "Request failed");
    throw new Error(text || `HTTP ${res.status}`);
  }
  return (await res.json()) as T;
}

export async function scanPrompt(
  prompt: string,
  options?: { simulateOutputLeak?: boolean; sessionId?: string }
): Promise<ScanResponse> {
  const res = await fetch(`${API_BASE_URL}/api/v1/scan`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      prompt,
      session_id: options?.sessionId ?? "enterprise-bank-lab",
      simulate_output_leak: options?.simulateOutputLeak ?? false,
    }),
  });
  return parseJsonOrThrow<ScanResponse>(res);
}

export async function fetchAnalytics(): Promise<AnalyticsResponse> {
  const res = await fetch(`${API_BASE_URL}/api/v1/analytics`, {
    cache: "no-store",
  });
  return parseJsonOrThrow<AnalyticsResponse>(res);
}

export async function fetchForensics(): Promise<ForensicDossier[]> {
  const res = await fetch(`${API_BASE_URL}/api/v1/forensics`, {
    cache: "no-store",
  });
  return parseJsonOrThrow<ForensicDossier[]>(res);
}

export async function fetchRulesBundle(): Promise<RulesBundleResponse> {
  const res = await fetch(`${API_BASE_URL}/api/v1/rules`, {
    cache: "no-store",
  });
  return parseJsonOrThrow<RulesBundleResponse>(res);
}

export async function updateFirewallRules(
  patch: Partial<FirewallRules>
): Promise<FirewallRules> {
  const res = await fetch(`${API_BASE_URL}/api/v1/rules`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(patch),
  });
  return parseJsonOrThrow<FirewallRules>(res);
}

export async function blockIpAddress(
  ipAddress: string,
  reason: string,
  source: "MANUAL" | "FORENSICS" = "FORENSICS"
): Promise<BlockedIpEntry> {
  const res = await fetch(`${API_BASE_URL}/api/v1/rules/block-ip`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ip_address: ipAddress, reason, source }),
  });
  return parseJsonOrThrow<BlockedIpEntry>(res);
}

export async function unblockIpAddress(ipAddress: string): Promise<void> {
  const res = await fetch(`${API_BASE_URL}/api/v1/rules/unblock-ip`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ip_address: ipAddress }),
  });
  await parseJsonOrThrow<{ unblocked: boolean }>(res);
}

export async function addCustomSignature(pattern: string): Promise<FirewallRules> {
  const res = await fetch(`${API_BASE_URL}/api/v1/rules/signatures`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ pattern }),
  });
  return parseJsonOrThrow<FirewallRules>(res);
}

export async function removeCustomSignature(pattern: string): Promise<FirewallRules> {
  const res = await fetch(
    `${API_BASE_URL}/api/v1/rules/signatures?pattern=${encodeURIComponent(pattern)}`,
    { method: "DELETE" }
  );
  return parseJsonOrThrow<FirewallRules>(res);
}

export async function generateApiKey(label: string): Promise<ApiKeyEntry> {
  const res = await fetch(`${API_BASE_URL}/api/v1/rules/api-key`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ label }),
  });
  return parseJsonOrThrow<ApiKeyEntry>(res);
}

export async function revokeApiKey(keyId: string): Promise<void> {
  const res = await fetch(`${API_BASE_URL}/api/v1/rules/api-key/${encodeURIComponent(keyId)}`, {
    method: "DELETE",
  });
  await parseJsonOrThrow<{ deleted: boolean }>(res);
}
