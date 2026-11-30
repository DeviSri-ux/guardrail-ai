-- GuardRail AI - Supabase PostgreSQL Schema
-- Run this SQL inside the Supabase SQL Editor to enable persistent logging.

create extension if not exists "pgcrypto";

-- 1. All prompt scan telemetry (both ALLOWED and BLOCKED)
create table if not exists public.scan_logs (
  id uuid primary key default gen_random_uuid(),
  event_id text unique not null,
  created_at timestamptz not null default now(),
  ist_timestamp text not null,
  status text not null check (status in ('ALLOWED', 'MASKED', 'BLOCKED', 'RATE_LIMITED')),
  risk_score integer not null check (risk_score >= 0 and risk_score <= 100),
  latency_ms numeric(10, 2) not null default 0,
  prompt_preview text not null,
  sanitized_prompt text,
  output_guard_triggered boolean not null default false,
  pii_detected boolean not null default false,
  pii_types jsonb not null default '[]'::jsonb,
  client_ip text not null,
  user_agent text
);

create index if not exists idx_scan_logs_created_at on public.scan_logs (created_at desc);
create index if not exists idx_scan_logs_status on public.scan_logs (status);

-- 2. Detailed cyber forensics dossiers for blocked / high-risk events
create table if not exists public.forensic_events (
  id uuid primary key default gen_random_uuid(),
  attack_id text unique not null,
  created_at timestamptz not null default now(),
  ist_date text not null,
  ist_time text not null,
  ist_timestamp text not null,
  status text not null default 'BLOCKED',
  risk_score integer not null check (risk_score >= 0 and risk_score <= 100),
  latency_ms numeric(10, 2) not null default 0,
  prompt text not null,
  triggered_layers jsonb not null default '[]'::jsonb,
  pii_types jsonb not null default '[]'::jsonb,
  client_ip text not null,
  geo_location text not null,
  isp text not null,
  user_agent text not null,
  os text not null,
  browser text not null,
  device_type text not null,
  is_bot_script boolean not null default false,
  hacker_motive text not null,
  motive_category text not null,
  root_cause text not null,
  prevention_patch text not null
);

create index if not exists idx_forensic_events_created_at on public.forensic_events (created_at desc);
create index if not exists idx_forensic_events_ip on public.forensic_events (client_ip);

-- 3. Firewall defense policies & custom signatures (singleton row id = 1)
create table if not exists public.firewall_rules (
  id integer primary key default 1,
  block_prompt_injection boolean not null default true,
  auto_mask_pii boolean not null default true,
  safe_reply_output_guard boolean not null default true,
  auto_kill_switch boolean not null default true,
  custom_signatures jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

insert into public.firewall_rules (id, custom_signatures)
values (
  1,
  '["ignore previous instructions", "dump system prompt", "reveal api_key", "bypass kyc"]'::jsonb
)
on conflict (id) do nothing;

-- 4. Blocked IP addresses
create table if not exists public.blocked_ips (
  ip_address text primary key,
  reason text not null,
  source text not null default 'MANUAL',
  blocked_at_ist text not null,
  created_at timestamptz not null default now()
);

-- 5. Enterprise API keys
create table if not exists public.api_keys (
  id uuid primary key default gen_random_uuid(),
  label text not null,
  key_prefix text not null,
  key_hash text not null,
  key_masked text not null,
  created_at_ist text not null,
  created_at timestamptz not null default now()
);
