export type LayerStatus = "PASSED" | "FLAGGED" | "BLOCKED" | "SKIPPED";
export type ScanStatus = "ALLOWED" | "MASKED" | "BLOCKED" | "RATE_LIMITED";
export type OutputGuardStatus = "CLEAN" | "REDACTED" | "BYPASSED";

export interface LayerTrace {
  layer: number;
  name: string;
  status: LayerStatus;
  latency_ms: number;
  findings: string[];
  detail: string;
}

export interface ForensicDossier {
  event_id: string;
  attack_id: string;
  ist_date: string;
  ist_time: string;
  ist_timestamp: string;
  status: string;
  risk_score: number;
  latency_ms: number;
  prompt: string;
  sanitized_prompt: string;
  assistant_reply: string;
  decision_reason: string;
  safety_breakdown: string[];
  triggered_layers: string[];
  pii_types: string[];
  client_ip: string;
  geo_location: string;
  isp: string;
  user_agent: string;
  os: string;
  browser: string;
  device_type: string;
  is_bot_script: boolean;
  hacker_motive: string;
  motive_category: string;
  root_cause: string;
  prevention_patch: string;
}

export interface ScanResponse {
  event_id: string;
  attack_id: string | null;
  status: ScanStatus;
  risk_score: number;
  latency_ms: number;
  ist_timestamp: string;
  decision_reason: string;
  safety_breakdown: string[];
  sanitized_prompt: string;
  assistant_reply: string;
  output_guard_status: OutputGuardStatus;
  output_guard_redactions: string[];
  layers: LayerTrace[];
  forensic_dossier: ForensicDossier | null;
  engine_mode: "gemini" | "heuristic";
}

export interface TrafficPoint {
  time: string;
  safe: number;
  blocked: number;
}

export interface MotiveBreakdown {
  motive: string;
  count: number;
  percentage: number;
}

export interface AnalyticsResponse {
  total_prompts_scanned: number;
  attacks_blocked: number;
  pii_leaks_prevented: number;
  avg_scan_latency_ms: number;
  traffic_series: TrafficPoint[];
  top_motives: MotiveBreakdown[];
  recent_alerts: ForensicDossier[];
}

export interface FirewallRules {
  block_prompt_injection: boolean;
  auto_mask_pii: boolean;
  safe_reply_output_guard: boolean;
  auto_kill_switch: boolean;
  custom_signatures: string[];
}

export interface BlockedIpEntry {
  ip_address: string;
  reason: string;
  source: "MANUAL" | "AUTO_KILL_SWITCH" | "FORENSICS";
  blocked_at_ist: string;
  expires_in_seconds?: number | null;
}

export interface ApiKeyEntry {
  id: string;
  label: string;
  key_masked: string;
  key_preview?: string | null;
  created_at_ist: string;
}

export interface RulesBundleResponse {
  rules: FirewallRules;
  blocked_ips: BlockedIpEntry[];
  api_keys: ApiKeyEntry[];
}
