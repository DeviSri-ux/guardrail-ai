"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, KeyRound, Mail, ShieldCheck } from "lucide-react";
import { GuardRailLogo } from "@/components/GuardRailLogo";
import { setDemoSessionCookie } from "@/lib/auth";
import {
  createSupabaseBrowserClient,
  isSupabaseConfigured,
} from "@/lib/supabase";

function LoginCard() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get("next") || "/dashboard";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const supabaseEnabled = isSupabaseConfigured();

  function handleDemoLogin() {
    setDemoSessionCookie();
    router.push(nextPath.startsWith("/dashboard") ? nextPath : "/dashboard");
    router.refresh();
  }

  async function handleEmailLogin(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);

    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      setErrorMsg(
        "Email login needs Supabase keys in frontend/.env.local. Click One-Click Demo Admin Login above to enter immediately."
      );
      return;
    }

    setLoading(true);
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (error) {
        setErrorMsg(error.message);
      } else {
        router.push("/dashboard");
        router.refresh();
      }
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogleLogin() {
    setErrorMsg(null);
    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      setErrorMsg(
        "Google login needs Supabase keys in frontend/.env.local. Click One-Click Demo Admin Login above to enter immediately."
      );
      return;
    }
    setLoading(true);
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/dashboard`,
      },
    });
    if (error) {
      setErrorMsg(error.message);
      setLoading(false);
    }
  }

  return (
    <div className="bg-dot-grid flex min-h-screen flex-col items-center justify-center px-4 py-8 sm:px-6 sm:py-12">
      <div className="mb-6 w-full max-w-md">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#475569] transition-colors hover:text-[#2563EB]"
        >
          <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.75} />
          Back to GuardRail AI
        </Link>
      </div>

      <div className="enterprise-card-brand w-full max-w-md">
        <div className="flex flex-col items-center text-center">
          <GuardRailLogo animate />
          <h1 className="mt-5 font-display text-xl font-bold text-[#1E293B]">
            Sign In to GuardRail AI
          </h1>
          <p className="mt-1.5 text-sm text-[#475569]">
            Test the live firewall, view attack charts, and inspect hacker reports.
          </p>
        </div>

        {/* One-Click Demo Admin Login */}
        <div className="mt-6 rounded-xl border border-[#2563EB]/20 bg-[#EFF6FF]/60 p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#1E293B]">
              Instant Admin Access
            </span>
            <span className="rounded-md bg-[#ECFDF5] px-2 py-0.5 font-mono text-[10px] font-semibold text-[#059669]">
              1-CLICK DEMO
            </span>
          </div>
          <p className="mt-1 text-xs text-[#475569]">
            Skip password setup and open all 4 security dashboard screens right away.
          </p>
          <button
            type="button"
            onClick={handleDemoLogin}
            className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-4 py-2.5 text-sm font-semibold text-[#FFFFFF] shadow-xs transition-colors hover:bg-[#1D4ED8]"
          >
            <ShieldCheck className="h-4 w-4" strokeWidth={1.75} />
            One-Click Demo Admin Login
          </button>
        </div>

        <div className="my-5 flex items-center gap-3">
          <div className="h-px flex-1 bg-[#E2E8F0]" />
          <span className="font-mono text-[11px] uppercase text-[#475569]">
            or sign in with company account
          </span>
          <div className="h-px flex-1 bg-[#E2E8F0]" />
        </div>

        <button
          type="button"
          onClick={() => void handleGoogleLogin()}
          disabled={loading}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] px-4 py-2.5 text-sm font-medium text-[#1E293B] transition-colors hover:border-[#2563EB]/40 hover:bg-[#EFF6FF]/40 disabled:opacity-50"
        >
          <KeyRound className="h-4 w-4 text-[#2563EB]" strokeWidth={1.75} />
          Continue with Google
        </button>

        <form onSubmit={handleEmailLogin} className="mt-4 space-y-3">
          <div>
            <label className="block text-xs font-medium text-[#475569]">
              Work Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@yourbank.com"
              className="mt-1 w-full rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] px-3 py-2 text-sm text-[#1E293B] placeholder:text-[#475569]/60 focus:border-[#2563EB] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#475569]">
              Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              className="mt-1 w-full rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] px-3 py-2 text-sm text-[#1E293B] placeholder:text-[#475569]/60 focus:border-[#2563EB] focus:outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-4 py-2.5 text-sm font-semibold text-[#1E293B] transition-colors hover:border-[#2563EB]/40 hover:bg-[#EFF6FF] disabled:opacity-50"
          >
            <Mail className="h-4 w-4 text-[#2563EB]" strokeWidth={1.75} />
            {loading ? "Signing in..." : "Sign In with Email"}
          </button>
        </form>

        {!supabaseEnabled && (
          <p className="mt-4 text-center font-mono text-[11px] text-[#475569]">
            Demo Login Ready · No external login keys needed
          </p>
        )}
        {errorMsg && (
          <div className="mt-4 rounded-xl border border-[#E11D48]/30 bg-[#FFF1F2] p-3 text-xs text-[#E11D48]">
            {errorMsg}
          </div>
        )}
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="bg-dot-grid flex min-h-screen items-center justify-center font-mono text-xs text-[#475569]">
          Loading sign in...
        </div>
      }
    >
      <LoginCard />
    </Suspense>
  );
}
