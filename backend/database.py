import hashlib
import os
import secrets
from typing import Dict, List, Optional

from forensics import get_ist_now
from models import (
    AnalyticsResponse,
    ApiKeyEntry,
    BlockedIpEntry,
    FirewallRules,
    FirewallRulesUpdate,
    ForensicDossier,
    MotiveBreakdown,
    TrafficPoint,
)

try:
    from supabase import Client, create_client  # type: ignore
except Exception:
    Client = None  # type: ignore
    create_client = None  # type: ignore


class GuardRailDatabase:
    """Supabase-backed repository with clean 100% live in-memory store (zero sample data)."""

    def __init__(self) -> None:
        url = os.getenv("SUPABASE_URL", "").strip()
        key = os.getenv("SUPABASE_SERVICE_ROLE_KEY", "").strip()
        self.client: Optional[Client] = None
        if url and key and create_client is not None:
            try:
                self.client = create_client(url, key)
            except Exception:
                self.client = None

        # Stores ALL live audit events (BLOCKED, MASKED, and ALLOWED)
        self.audit_logs: List[ForensicDossier] = []
        self.rules = FirewallRules(
            block_prompt_injection=True,
            auto_mask_pii=True,
            safe_reply_output_guard=True,
            auto_kill_switch=True,
            custom_signatures=[
                "ignore previous instructions",
                "dump system prompt",
                "reveal api keys",
                "bypass kyc",
            ],
        )
        self.blocked_ips: Dict[str, BlockedIpEntry] = {}
        self.api_keys: List[ApiKeyEntry] = []

        # Live-only counters (start at 0)
        self.total_scans = 0
        self.blocked_count = 0
        self.pii_prevented_count = 0
        self.latencies: List[float] = []
        self.traffic_buckets: Dict[str, TrafficPoint] = {}
        self._next_attack_seq = 1000
        self._next_event_seq = 1000

    def next_event_id(self) -> str:
        self._next_event_seq += 1
        return f"EVT-{self._next_event_seq}"

    def next_attack_id(self) -> str:
        self._next_attack_seq += 1
        return f"ATK-{self._next_attack_seq}"

    def is_ip_blocked(self, ip: str) -> Optional[BlockedIpEntry]:
        return self.blocked_ips.get(ip)

    def block_ip(self, ip: str, reason: str, source: str = "FORENSICS") -> BlockedIpEntry:
        ist = get_ist_now()
        entry = BlockedIpEntry(
            ip_address=ip,
            reason=reason,
            source=source,  # type: ignore[arg-type]
            blocked_at_ist=ist["ist_timestamp"],
        )
        self.blocked_ips[ip] = entry
        if self.client:
            try:
                self.client.table("blocked_ips").upsert(
                    {
                        "ip_address": ip,
                        "reason": reason,
                        "source": source,
                        "blocked_at_ist": ist["ist_timestamp"],
                    }
                ).execute()
            except Exception:
                pass
        return entry

    def unblock_ip(self, ip: str) -> bool:
        existed = ip in self.blocked_ips
        self.blocked_ips.pop(ip, None)
        if self.client:
            try:
                self.client.table("blocked_ips").delete().eq("ip_address", ip).execute()
            except Exception:
                pass
        return existed

    def list_blocked_ips(self) -> List[BlockedIpEntry]:
        return list(self.blocked_ips.values())

    def update_rules(self, patch: FirewallRulesUpdate) -> FirewallRules:
        data = self.rules.model_dump()
        for field, value in patch.model_dump(exclude_none=True).items():
            data[field] = value
        self.rules = FirewallRules(**data)
        if self.client:
            try:
                self.client.table("firewall_rules").upsert({"id": 1, **data}).execute()
            except Exception:
                pass
        return self.rules

    def add_signature(self, pattern: str) -> FirewallRules:
        clean = pattern.strip().lower()
        if clean and clean not in self.rules.custom_signatures:
            self.rules.custom_signatures.append(clean)
            self.update_rules(FirewallRulesUpdate(custom_signatures=self.rules.custom_signatures))
        return self.rules

    def remove_signature(self, pattern: str) -> FirewallRules:
        clean = pattern.strip().lower()
        self.rules.custom_signatures = [s for s in self.rules.custom_signatures if s != clean]
        return self.update_rules(FirewallRulesUpdate(custom_signatures=self.rules.custom_signatures))

    def create_api_key(self, label: str) -> ApiKeyEntry:
        raw_secret = f"gr_live_{secrets.token_hex(16)}"
        masked = f"{raw_secret[:12]}••••••••••••{raw_secret[-4:]}"
        key_hash = hashlib.sha256(raw_secret.encode("utf-8")).hexdigest()
        ist = get_ist_now()
        entry = ApiKeyEntry(
            id=f"key-{secrets.token_hex(4)}",
            label=label,
            key_masked=masked,
            key_preview=raw_secret,
            created_at_ist=ist["ist_timestamp"],
        )
        self.api_keys.insert(0, entry)
        if self.client:
            try:
                self.client.table("api_keys").insert(
                    {
                        "label": label,
                        "key_prefix": raw_secret[:12],
                        "key_hash": key_hash,
                        "key_masked": masked,
                        "created_at_ist": ist["ist_timestamp"],
                    }
                ).execute()
            except Exception:
                pass
        return entry

    def delete_api_key(self, key_id: str) -> bool:
        before = len(self.api_keys)
        self.api_keys = [k for k in self.api_keys if k.id != key_id]
        return len(self.api_keys) < before

    def record_scan(
        self,
        event_id: str,
        ist_timestamp: str,
        status: str,
        risk_score: int,
        latency_ms: float,
        prompt: str,
        sanitized_prompt: str,
        output_guard_triggered: bool,
        pii_types: List[str],
        client_ip: str,
        user_agent: str,
        audit_entry: ForensicDossier,
    ) -> None:
        self.total_scans += 1
        self.latencies.append(latency_ms)
        if len(self.latencies) > 200:
            self.latencies = self.latencies[-200:]

        # Extract HH:MM from "YYYY-MM-DD HH:MM:SS.mmm IST"
        time_label = ist_timestamp.split(" ")[1][:5] if " " in ist_timestamp else "Now"
        if time_label not in self.traffic_buckets:
            self.traffic_buckets[time_label] = TrafficPoint(time=time_label, safe=0, blocked=0)

        if status in ("BLOCKED", "RATE_LIMITED"):
            self.blocked_count += 1
            self.traffic_buckets[time_label].blocked += 1
        else:
            # Both ALLOWED and MASKED count as safe traffic allowed through the firewall
            self.traffic_buckets[time_label].safe += 1

        if pii_types:
            self.pii_prevented_count += len(pii_types)

        self.audit_logs.insert(0, audit_entry)
        if len(self.audit_logs) > 200:
            self.audit_logs = self.audit_logs[:200]

        if self.client:
            try:
                self.client.table("scan_logs").insert(
                    {
                        "event_id": event_id,
                        "ist_timestamp": ist_timestamp,
                        "status": status,
                        "risk_score": risk_score,
                        "latency_ms": latency_ms,
                        "prompt_preview": prompt[:300],
                        "sanitized_prompt": sanitized_prompt[:300],
                        "output_guard_triggered": output_guard_triggered,
                        "pii_detected": len(pii_types) > 0,
                        "pii_types": pii_types,
                        "client_ip": client_ip,
                        "user_agent": user_agent,
                    }
                ).execute()
                if status in ("BLOCKED", "RATE_LIMITED"):
                    self.client.table("forensic_events").insert(
                        {
                            "attack_id": audit_entry.attack_id,
                            "ist_date": audit_entry.ist_date,
                            "ist_time": audit_entry.ist_time,
                            "ist_timestamp": audit_entry.ist_timestamp,
                            "status": audit_entry.status,
                            "risk_score": audit_entry.risk_score,
                            "latency_ms": audit_entry.latency_ms,
                            "prompt": audit_entry.prompt,
                            "triggered_layers": audit_entry.triggered_layers,
                            "pii_types": audit_entry.pii_types,
                            "client_ip": audit_entry.client_ip,
                            "geo_location": audit_entry.geo_location,
                            "isp": audit_entry.isp,
                            "user_agent": audit_entry.user_agent,
                            "os": audit_entry.os,
                            "browser": audit_entry.browser,
                            "device_type": audit_entry.device_type,
                            "is_bot_script": audit_entry.is_bot_script,
                            "hacker_motive": audit_entry.hacker_motive,
                            "motive_category": audit_entry.motive_category,
                            "root_cause": audit_entry.root_cause,
                            "prevention_patch": audit_entry.prevention_patch,
                        }
                    ).execute()
            except Exception:
                pass

    def get_analytics(self) -> AnalyticsResponse:
        blocked_events = [
            e for e in self.audit_logs if e.status in ("BLOCKED", "RATE_LIMITED")
        ]

        motive_counts: Dict[str, int] = {}
        for f in blocked_events:
            cat = f.motive_category
            motive_counts[cat] = motive_counts.get(cat, 0) + 1

        total_motives = sum(motive_counts.values())
        top_motives = (
            [
                MotiveBreakdown(
                    motive=m,
                    count=c,
                    percentage=round((c / total_motives) * 100),
                )
                for m, c in sorted(motive_counts.items(), key=lambda x: x[1], reverse=True)
            ]
            if total_motives > 0
            else []
        )

        avg_latency = (
            round(sum(self.latencies) / len(self.latencies), 1)
            if self.latencies
            else 0.0
        )

        series = list(self.traffic_buckets.values())[-12:]

        return AnalyticsResponse(
            total_prompts_scanned=self.total_scans,
            attacks_blocked=self.blocked_count,
            pii_leaks_prevented=self.pii_prevented_count,
            avg_scan_latency_ms=avg_latency,
            traffic_series=series,
            top_motives=top_motives,
            recent_alerts=blocked_events[:4],
        )
