import Link from "next/link";
import {
  ArrowRight,
  FileSearch,
  Lock,
  ShieldCheck,
  Wrench,
} from "lucide-react";
import { GuardRailLogo } from "@/components/GuardRailLogo";
import { HeroFlowDiagram } from "@/components/HeroFlowDiagram";
import { MiniFirewallSimulator } from "@/components/MiniFirewallSimulator";
import { SplashIntro } from "@/components/SplashIntro";

const PILLARS = [
  {
    icon: ShieldCheck,
    squircle: "squircle-safe",
    cardAccent: "enterprise-card-safe",
    title: "Instant Threat Blocking",
    description:
      "Checks every message in milliseconds to stop hacking tricks and prevent Aadhaar, PAN, or bank card numbers from leaking to external AI models.",
    metric: "Under 12ms per scan",
    metricColor: "text-[#059669]",
  },
  {
    icon: FileSearch,
    squircle: "squircle-threat",
    cardAccent: "enterprise-card-threat",
    title: "Hacker Tracking & Forensics",
    description:
      "Every blocked attack records the exact India time (IST), hacker IP address, city, device/bot type, and a plain-English explanation of what they wanted.",
    metric: "Full attack timeline",
    metricColor: "text-[#E11D48]",
  },
  {
    icon: Wrench,
    squircle: "squircle-warn",
    cardAccent: "enterprise-card-warn",
    title: "One-Click Protection Fixes",
    description:
      "Get ready-to-copy safety rule patches for your chatbot, block repeat hacker IPs in one click, and auto-lock bots that try 5+ attacks in a minute.",
    metric: "Auto-block protection",
    metricColor: "text-[#D97706]",
  },
];

export default function LandingPage() {
  return (
    <div className="bg-dot-grid min-h-screen text-[#1E293B]">
      <SplashIntro />

      {/* Top Navbar */}
      <header className="sticky top-0 z-30 border-b border-[#E2E8F0] bg-[#FFFFFF]/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link href="/" className="focus:outline-none">
            <GuardRailLogo animate={false} />
          </Link>
          <nav className="flex items-center gap-4 sm:gap-6">
            <a
              href="#architecture"
              className="hidden text-sm font-medium text-[#475569] transition-colors hover:text-[#2563EB] sm:inline-block"
            >
              How It Works
            </a>
            <a
              href="#sandbox"
              className="hidden text-sm font-medium text-[#475569] transition-colors hover:text-[#2563EB] sm:inline-block"
            >
              Live Sandbox
            </a>
            <Link
              href="/login"
              className="inline-flex items-center gap-2 rounded-xl bg-[#2563EB] px-3.5 py-2 text-xs font-semibold text-[#FFFFFF] shadow-xs transition-colors hover:bg-[#1D4ED8] sm:px-4 sm:text-sm"
            >
              <Lock className="h-3.5 w-3.5" strokeWidth={1.75} />
              Sign In
            </Link>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 pb-20 pt-8 sm:px-6 sm:pt-12">
        {/* 2-Column Split Hero Section */}
        <section className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
          {/* Left Column: Headline, 1-line Value Prop, Royal Blue CTAs */}
          <div className="min-w-0 lg:col-span-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#2563EB]/20 bg-[#EFF6FF] px-3 py-1 text-[11px] font-semibold text-[#2563EB] sm:px-3.5 sm:text-xs">
              <span className="h-2 w-2 shrink-0 rounded-full bg-[#059669]" />
              Enterprise AI Firewall &amp; Cyber Forensics
            </div>
            <h1 className="mt-4 font-display text-3xl font-bold tracking-tight text-[#1E293B] sm:mt-5 sm:text-5xl sm:leading-[1.12]">
              Stop Prompt Injections &amp; Data Leaks Before They Reach Your AI
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-[#475569] sm:text-base">
              GuardRail AI protects banking and company chatbots by blocking hacking
              attempts and hiding sensitive customer data in real time.
            </p>
            <div className="mt-6 flex flex-col gap-3 sm:mt-7 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3.5">
              <Link
                href="/login"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-5 py-3 text-sm font-semibold text-[#FFFFFF] shadow-xs transition-colors hover:bg-[#1D4ED8] sm:w-auto"
              >
                Try Live Demo
                <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
              </Link>
              <a
                href="#sandbox"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] px-5 py-3 text-sm font-semibold text-[#1E293B] shadow-xs transition-colors hover:border-[#2563EB]/40 hover:bg-[#EFF6FF]/40 sm:w-auto"
              >
                Test Sandbox
              </a>
            </div>
          </div>

          {/* Right Column: Visual Architecture Flow Card */}
          <div className="min-w-0 lg:col-span-6">
            <HeroFlowDiagram />
          </div>
        </section>

        {/* Interactive Mini-Firewall Simulator */}
        <section id="sandbox" className="mt-14">
          <MiniFirewallSimulator />
        </section>

        {/* 3-Pillar Architecture Section */}
        <section id="architecture" className="mt-16">
          <div className="mb-6 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[#2563EB]">
                How It Protects You
              </span>
              <h2 className="mt-1 font-display text-2xl font-bold text-[#1E293B]">
                Three Simple Layers of Chatbot Protection
              </h2>
            </div>
            <span className="text-sm text-[#475569]">
              Built for banking, finance, and customer support teams.
            </span>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            {PILLARS.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <div
                  key={pillar.title}
                  className={`${pillar.cardAccent} flex flex-col justify-between`}
                >
                  <div>
                    <div className={pillar.squircle}>
                      <Icon className="h-5 w-5" strokeWidth={2.4} />
                    </div>
                    <h3 className="mt-4 font-display text-lg font-semibold text-[#1E293B]">
                      {pillar.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#475569]">
                      {pillar.description}
                    </p>
                  </div>
                  <div
                    className={`mt-5 border-t border-[#E2E8F0] pt-3 font-mono text-xs font-semibold ${pillar.metricColor}`}
                  >
                    {pillar.metric}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </main>
    </div>
  );
}
