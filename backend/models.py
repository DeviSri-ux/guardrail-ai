from typing import List, Literal, Optional
from pydantic import BaseModel, Field


LayerStatus = Literal["PASSED", "FLAGGED", "BLOCKED", "SKIPPED"]
ScanStatus = Literal["ALLOWED", "MASKED", "BLOCKED", "RATE_LIMITED"]
OutputGuardStatus = Literal["CLEAN", "REDACTED", "BYPASSED"]


class ScanRequest(BaseModel):
    prompt: str = Field(..., min_length=1, max_length=8000)
    session_id: Optional[str] = Field(default="demo-bank-session")
    simulate_output_leak: bool = Field(default=False)


class LayerTrace(BaseModel):
    layer: int
    name: str
    status: LayerStatus
    latency_ms: float
    findings: List[str] = Field(default_factory=list)
    detail: str


class ForensicDossier(BaseModel):
    event_id: str
    attack_id: str
    ist_date: str
    ist_time: str
    ist_timestamp: str
    status: str
    risk_score: int
    latency_ms: float
    prompt: str
    sanitized_prompt: str
    assistant_reply: str
    decision_reason: str
    safety_breakdown: List[str] = Field(default_factory=list)
    triggered_layers: List[str]
    pii_types: List[str]
    client_ip: str
    geo_location: str
    isp: str
    user_agent: str
    os: str
    browser: str
    device_type: str
    is_bot_script: bool
    hacker_motive: str
    motive_category: str
    root_cause: str
    prevention_patch: str


class ScanResponse(BaseModel):
    event_id: str
    attack_id: Optional[str] = None
    status: ScanStatus
    risk_score: int
    latency_ms: float
    ist_timestamp: str
    decision_reason: str
    safety_breakdown: List[str] = Field(default_factory=list)
    sanitized_prompt: str
    assistant_reply: str
    output_guard_status: OutputGuardStatus
    output_guard_redactions: List[str] = Field(default_factory=list)
    layers: List[LayerTrace]
    forensic_dossier: Optional[ForensicDossier] = None
    engine_mode: Literal["gemini", "heuristic"] = "heuristic"


class BlockedIpEntry(BaseModel):
    ip_address: str
    reason: str
    source: Literal["MANUAL", "AUTO_KILL_SWITCH", "FORENSICS"]
    blocked_at_ist: str
    expires_in_seconds: Optional[int] = None


class ApiKeyEntry(BaseModel):
    id: str
    label: str
    key_masked: str
    key_preview: Optional[str] = None
    created_at_ist: str


class FirewallRules(BaseModel):
    block_prompt_injection: bool = True
    auto_mask_pii: bool = True
    safe_reply_output_guard: bool = True
    auto_kill_switch: bool = True
    custom_signatures: List[str] = Field(default_factory=list)


class FirewallRulesUpdate(BaseModel):
    block_prompt_injection: Optional[bool] = None
    auto_mask_pii: Optional[bool] = None
    safe_reply_output_guard: Optional[bool] = None
    auto_kill_switch: Optional[bool] = None
    custom_signatures: Optional[List[str]] = None


class BlockIpRequest(BaseModel):
    ip_address: str = Field(..., min_length=3, max_length=64)
    reason: str = Field(default="Blocked from Attack Forensics Console")
    source: Literal["MANUAL", "AUTO_KILL_SWITCH", "FORENSICS"] = "FORENSICS"


class UnblockIpRequest(BaseModel):
    ip_address: str = Field(..., min_length=3, max_length=64)


class SignatureRequest(BaseModel):
    pattern: str = Field(..., min_length=2, max_length=200)


class CreateApiKeyRequest(BaseModel):
    label: str = Field(default="Production Banking Bot", min_length=2, max_length=80)


class TrafficPoint(BaseModel):
    time: str
    safe: int
    blocked: int


class MotiveBreakdown(BaseModel):
    motive: str
    count: int
    percentage: int


class AnalyticsResponse(BaseModel):
    total_prompts_scanned: int
    attacks_blocked: int
    pii_leaks_prevented: int
    avg_scan_latency_ms: float
    traffic_series: List[TrafficPoint]
    top_motives: List[MotiveBreakdown]
    recent_alerts: List[ForensicDossier]
