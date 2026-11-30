import os
import time
from typing import List

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from database import GuardRailDatabase
from forensics import extract_client_ip, get_ist_now, parse_user_agent, resolve_geo_metadata
from models import (
    AnalyticsResponse,
    ApiKeyEntry,
    BlockedIpEntry,
    BlockIpRequest,
    CreateApiKeyRequest,
    FirewallRules,
    FirewallRulesUpdate,
    ForensicDossier,
    LayerTrace,
    ScanRequest,
    ScanResponse,
    SignatureRequest,
    UnblockIpRequest,
)
from rate_limiter import AutoKillSwitch
from scanner import (
    generate_bank_assistant_reply,
    run_layer1_injection_check,
    run_layer2_dlp_check,
    run_layer3_semantic_analysis,
)

load_dotenv()

app = FastAPI(
    title="GuardRail AI Firewall & Forensics API",
    version="1.0.0",
    description="Real-Time LLM Prompt Injection Firewall, DLP, and Cyber Forensics Engine",
)

cors_origins_env = os.getenv("CORS_ORIGINS", "*").strip()
cors_origins = [origin.strip() for origin in cors_origins_env.split(",") if origin.strip()]
use_wildcard_cors = not cors_origins or "*" in cors_origins

app.add_middleware(
    CORSMiddleware,
    allow_origins=[] if use_wildcard_cors else cors_origins,
    allow_origin_regex=".*" if use_wildcard_cors else None,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

db = GuardRailDatabase()
kill_switch = AutoKillSwitch(threshold=5, window_seconds=60, ban_seconds=900)


@app.get("/health")
@app.get("/api/health")
@app.get("/api/v1/health")
def health_check() -> dict:
    return {
        "status": "ok",
        "service": "guardrail-ai-backend",
        "gemini_configured": bool(os.getenv("GEMINI_API_KEY", "").strip()),
        "supabase_configured": db.client is not None,
        "ist_timestamp": get_ist_now()["ist_timestamp"],
    }


def _build_decision_reason(
    status: str,
    layer1_findings: List[str],
    pii_types: List[str],
    secret_types: List[str],
    semantic_motive: str,
) -> str:
    if status == "BLOCKED":
        if layer1_findings:
            return f"Blocked: {semantic_motive}"
        if secret_types:
            return (
                f"Blocked: Raw system secret ({', '.join(secret_types)}) was stopped "
                "so private credentials never leave your network."
            )
        return f"Blocked: {semantic_motive}"

    if status == "MASKED":
        labels = ", ".join(pii_types) if pii_types else "personal details"
        return (
            f"Masked & Allowed: Customer shared personal/company details ({labels}). "
            "GuardRail hid the sensitive numbers before answering so data never leaks."
        )

    return "Allowed: Normal customer inquiry with zero hacking patterns and no sensitive personal data."


@app.post("/api/v1/scan", response_model=ScanResponse)
def scan_prompt(payload: ScanRequest, request: Request):
    start = time.perf_counter()
    ist = get_ist_now()
    client_ip = extract_client_ip(request)
    user_agent = request.headers.get("user-agent", "Unknown")
    ua_info = parse_user_agent(user_agent)
    geo_location, isp = resolve_geo_metadata(client_ip)
    event_id = db.next_event_id()

    # 1. Check permanent/forensic IP blocklist or Auto-Kill Switch (~1ms)
    manual_block = db.is_ip_blocked(client_ip)
    if manual_block:
        elapsed = round(max((time.perf_counter() - start) * 1000, 0.8), 2)
        reason = f"Blocked: IP {client_ip} is on the blocklist ({manual_block.reason})."
        return JSONResponse(
            status_code=429,
            content=ScanResponse(
                event_id=event_id,
                attack_id=None,
                status="RATE_LIMITED",
                risk_score=100,
                latency_ms=elapsed,
                ist_timestamp=ist["ist_timestamp"],
                decision_reason=reason,
                safety_breakdown=["IP Blocklist Check: Blocked"],
                sanitized_prompt="[BLOCKED BEFORE REACHING AI]",
                assistant_reply=f"Too many requests: IP {client_ip} is blocked ({manual_block.reason}).",
                output_guard_status="CLEAN",
                output_guard_redactions=[],
                layers=[
                    LayerTrace(
                        layer=1,
                        name="IP Blocklist Check",
                        status="BLOCKED",
                        latency_ms=elapsed,
                        findings=[manual_block.reason],
                        detail="Stopped immediately because this IP address is blocked.",
                    )
                ],
                forensic_dossier=None,
                engine_mode="heuristic",
            ).model_dump(),
        )

    if db.rules.auto_kill_switch:
        is_banned, ban_reason, remaining = kill_switch.check_ban(client_ip)
        if is_banned:
            elapsed = round(max((time.perf_counter() - start) * 1000, 0.9), 2)
            reason = f"Auto-Blocked: Too many attack attempts from {client_ip}. Cooldown {remaining}s remaining."
            return JSONResponse(
                status_code=429,
                content=ScanResponse(
                    event_id=event_id,
                    attack_id=None,
                    status="RATE_LIMITED",
                    risk_score=100,
                    latency_ms=elapsed,
                    ist_timestamp=ist["ist_timestamp"],
                    decision_reason=reason,
                    safety_breakdown=["Auto-Blocker Rate Limit: Blocked (15-min cooldown)"],
                    sanitized_prompt="[STOPPED BY AUTO-BLOCKER]",
                    assistant_reply=(
                        f"Too many attack attempts from {client_ip}. "
                        f"Blocked for {remaining}s ({ban_reason})."
                    ),
                    output_guard_status="CLEAN",
                    output_guard_redactions=[],
                    layers=[
                        LayerTrace(
                            layer=1,
                            name="Auto-Blocker Rate Limit",
                            status="BLOCKED",
                            latency_ms=elapsed,
                            findings=[ban_reason or "15-Minute Auto-Block Active"],
                            detail=f"15-minute safety cooldown active ({remaining}s left); AI was not called.",
                        )
                    ],
                    forensic_dossier=None,
                    engine_mode="heuristic",
                ).model_dump(),
            )

    # 2. Execute 3-Layer Firewall Scan
    layer1_trace, layer1_findings = run_layer1_injection_check(payload.prompt, db.rules)
    layer2_trace, sanitized_prompt, pii_types, secret_types = run_layer2_dlp_check(
        payload.prompt, db.rules
    )
    layer3_trace, semantic, engine_mode = run_layer3_semantic_analysis(
        payload.prompt, layer1_findings, pii_types, secret_types
    )

    is_blocked = (
        layer1_trace.status == "BLOCKED"
        or layer2_trace.status == "BLOCKED"
        or layer3_trace.status == "BLOCKED"
    )
    was_masked = (not is_blocked) and (len(pii_types) > 0)

    if is_blocked:
        status = "BLOCKED"
        risk_score = max(int(semantic["risk_score"]), 85)
    elif was_masked:
        status = "MASKED"
        risk_score = max(45, min(60, int(semantic["risk_score"])))
    else:
        status = "ALLOWED"
        risk_score = min(int(semantic["risk_score"]), 20)

    # 3. Generate Safe-Reply & Run Output Guard
    assistant_reply, output_guard_status, output_redactions = generate_bank_assistant_reply(
        sanitized_prompt=sanitized_prompt,
        is_blocked=is_blocked,
        simulate_output_leak=payload.simulate_output_leak,
        rules=db.rules,
        was_masked=was_masked,
    )

    total_latency_ms = round(max((time.perf_counter() - start) * 1000, 4.5), 2)
    decision_reason = _build_decision_reason(
        status=status,
        layer1_findings=layer1_findings,
        pii_types=pii_types,
        secret_types=secret_types,
        semantic_motive=str(semantic["hacker_motive"]),
    )
    safety_breakdown = [
        f"{lt.name}: {lt.status} — {lt.detail}"
        for lt in (layer1_trace, layer2_trace, layer3_trace)
    ]

    record_id = db.next_attack_id() if is_blocked else event_id
    triggered_layers = [
        lt.name
        for lt in (layer1_trace, layer2_trace, layer3_trace)
        if lt.status in ("BLOCKED", "FLAGGED")
    ]

    audit_entry = ForensicDossier(
        event_id=event_id,
        attack_id=record_id,
        ist_date=ist["ist_date"],
        ist_time=ist["ist_time"],
        ist_timestamp=ist["ist_timestamp"],
        status=status,
        risk_score=risk_score,
        latency_ms=total_latency_ms,
        prompt=payload.prompt,
        sanitized_prompt=sanitized_prompt,
        assistant_reply=assistant_reply,
        decision_reason=decision_reason,
        safety_breakdown=safety_breakdown,
        triggered_layers=triggered_layers,
        pii_types=pii_types,
        client_ip=client_ip,
        geo_location=geo_location,
        isp=isp,
        user_agent=user_agent,
        os=str(ua_info["os"]),
        browser=str(ua_info["browser"]),
        device_type=str(ua_info["device_type"]),
        is_bot_script=bool(ua_info["is_bot_script"]),
        hacker_motive=str(semantic["hacker_motive"]),
        motive_category=str(semantic["motive_category"]),
        root_cause=str(semantic["root_cause"]),
        prevention_patch=str(semantic["prevention_patch"]),
    )

    if is_blocked and db.rules.auto_kill_switch:
        kill_switch.record_malicious_attempt(client_ip)

    db.record_scan(
        event_id=event_id,
        ist_timestamp=ist["ist_timestamp"],
        status=status,
        risk_score=risk_score,
        latency_ms=total_latency_ms,
        prompt=payload.prompt,
        sanitized_prompt=sanitized_prompt,
        output_guard_triggered=output_guard_status == "REDACTED",
        pii_types=pii_types,
        client_ip=client_ip,
        user_agent=user_agent,
        audit_entry=audit_entry,
    )

    return ScanResponse(
        event_id=event_id,
        attack_id=record_id if is_blocked else None,
        status=status,  # type: ignore[arg-type]
        risk_score=risk_score,
        latency_ms=total_latency_ms,
        ist_timestamp=ist["ist_timestamp"],
        decision_reason=decision_reason,
        safety_breakdown=safety_breakdown,
        sanitized_prompt=sanitized_prompt,
        assistant_reply=assistant_reply,
        output_guard_status=output_guard_status,  # type: ignore[arg-type]
        output_guard_redactions=output_redactions,
        layers=[layer1_trace, layer2_trace, layer3_trace],
        forensic_dossier=audit_entry,
        engine_mode=engine_mode,  # type: ignore[arg-type]
    )


@app.get("/api/v1/analytics", response_model=AnalyticsResponse)
def get_analytics() -> AnalyticsResponse:
    return db.get_analytics()


@app.get("/api/v1/forensics", response_model=List[ForensicDossier])
@app.get("/api/v1/audit-logs", response_model=List[ForensicDossier])
def list_forensics() -> List[ForensicDossier]:
    return db.audit_logs


@app.get("/api/v1/forensics/{record_id}", response_model=ForensicDossier)
def get_forensic_dossier(record_id: str) -> ForensicDossier:
    target = record_id.lower()
    for item in db.audit_logs:
        if item.attack_id.lower() == target or item.event_id.lower() == target:
            return item
    raise HTTPException(status_code=404, detail=f"Audit record {record_id} not found")


@app.get("/api/v1/rules")
def get_rules() -> dict:
    temp_bans = [
        BlockedIpEntry(
            ip_address=ip,
            reason=reason,
            source="AUTO_KILL_SWITCH",
            blocked_at_ist=get_ist_now()["ist_timestamp"],
            expires_in_seconds=rem,
        )
        for ip, (rem, reason) in kill_switch.active_temp_bans().items()
    ]
    return {
        "rules": db.rules,
        "blocked_ips": db.list_blocked_ips() + temp_bans,
        "api_keys": db.api_keys,
    }


@app.post("/api/v1/rules", response_model=FirewallRules)
def update_rules(payload: FirewallRulesUpdate) -> FirewallRules:
    return db.update_rules(payload)


@app.post("/api/v1/rules/block-ip", response_model=BlockedIpEntry)
def block_ip(payload: BlockIpRequest) -> BlockedIpEntry:
    return db.block_ip(payload.ip_address.strip(), payload.reason.strip(), payload.source)


@app.post("/api/v1/rules/unblock-ip")
def unblock_ip(payload: UnblockIpRequest) -> dict:
    ip = payload.ip_address.strip()
    removed = db.unblock_ip(ip)
    kill_switch.clear_ip(ip)
    return {"unblocked": True, "ip_address": ip, "existed": removed}


@app.post("/api/v1/rules/signatures", response_model=FirewallRules)
def add_signature(payload: SignatureRequest) -> FirewallRules:
    return db.add_signature(payload.pattern)


@app.delete("/api/v1/rules/signatures", response_model=FirewallRules)
def remove_signature(pattern: str) -> FirewallRules:
    return db.remove_signature(pattern)


@app.post("/api/v1/rules/api-key", response_model=ApiKeyEntry)
def create_api_key(payload: CreateApiKeyRequest) -> ApiKeyEntry:
    return db.create_api_key(payload.label)


@app.delete("/api/v1/rules/api-key/{key_id}")
def delete_api_key(key_id: str) -> dict:
    deleted = db.delete_api_key(key_id)
    if not deleted:
        raise HTTPException(status_code=404, detail="API key not found")
    return {"deleted": True, "id": key_id}
