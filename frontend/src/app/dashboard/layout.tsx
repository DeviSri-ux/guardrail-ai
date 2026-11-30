"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  BarChart3,
  Fingerprint,
  LogOut,
  PanelLeftClose,
  PanelLeftOpen,
  Shield,
  Terminal,
} from "lucide-react";
import { GuardRailLogo } from "@/components/GuardRailLogo";
import { clearDemoSessionCookie, hasDemoSessionCookie } from "@/lib/auth";
import { createSupabaseBrowserClient } from "@/lib/supabase";

const NAV_ITEMS = [
  {
    href: "/dashboard",
    label: "Live Test Lab",
    shortLabel: "Lab",
    icon: Terminal,
    inactiveBadge: "bg-[#EFF6FF] text-[#2563EB]",
  },
  {
    href: "/dashboard/analytics",
    label: "Threat Center",
    shortLabel: "Threats",
    icon: BarChart3,
    inactiveBadge: "bg-[#ECFDF5] text-[#059669]",
  },
  {
    href: "/dashboard/forensics",
    label: "Attack Forensics",
    shortLabel: "Forensics",
    icon: Fingerprint,
    inactiveBadge: "bg-[#FFFBEB] text-[#D97706]",
  },
  {
    href: "/dashboard/rules",
    label: "Defense Rules",
    shortLabel: "Rules",
    icon: Shield,
    inactiveBadge: "bg-[#FFF1F2] text-[#E11D48]",
  },
];

function getPageHeader(pathname: string): { title: string; subtitle: string } {
  if (pathname.startsWith("/dashboard/analytics")) {
    return {
      title: "Threat Center",
      subtitle: "Live traffic overview and recent blocked attacks",
    };
  }
  if (pathname.startsWith("/dashboard/forensics")) {
    return {
      title: "Attack Forensics",
      subtitle: "Who attacked, what they wanted, and how to stop it",
    };
  }
  if (pathname.startsWith("/dashboard/rules")) {
    return {
      title: "Defense Rules",
      subtitle: "Safety switches, blocked IPs, and chatbot API keys",
    };
  }
  return {
    title: "Live Test Lab",
    subtitle: "Test safe questions and hacking tricks in real time",
  };
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [collapsed, setCollapsed] = useState(false);
  const [istClock, setIstClock] = useState<string>("--:--:-- IST");
  const [authorized, setAuthorized] = useState(false);

  useEffect(() => {
    let active = true;

    async function verifySession() {
      if (hasDemoSessionCookie()) {
        if (active) setAuthorized(true);
        return;
      }

      const hasSupabaseCookie =
        typeof document !== "undefined" &&
        document.cookie
          .split(";")
          .some((c) => c.trim().startsWith("sb-") && c.includes("auth-token"));

      if (hasSupabaseCookie) {
        if (active) setAuthorized(true);
        return;
      }

      const supabase = createSupabaseBrowserClient();
      if (supabase) {
        try {
          const { data } = await supabase.auth.getSession();
          if (data.session) {
            if (active) setAuthorized(true);
            return;
          }
        } catch {
          // fall through to login redirect
        }
      }

      router.replace(`/login?next=${encodeURIComponent(pathname)}`);
    }

    void verifySession();
    return () => {
      active = false;
    };
  }, [pathname, router]);

  useEffect(() => {
    const updateClock = () => {
      try {
        const formatted = new Intl.DateTimeFormat("en-IN", {
          timeZone: "Asia/Kolkata",
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: false,
        }).format(new Date());
        setIstClock(`${formatted} IST`);
      } catch {
        setIstClock("IST Active");
      }
    };
    updateClock();
    const timer = setInterval(updateClock, 1000);
    return () => clearInterval(timer);
  }, []);

  async function handleSignOut() {
    clearDemoSessionCookie();
    const supabase = createSupabaseBrowserClient();
    if (supabase) {
      await supabase.auth.signOut().catch(() => {});
    }
    router.push("/login");
    router.refresh();
  }

  const headerInfo = getPageHeader(pathname);

  if (!authorized) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F8FAFC] px-4 text-[#1E293B]">
        <div className="rounded-2xl border border-[#E2E8F0] bg-[#FFFFFF] px-6 py-4 font-mono text-xs font-medium text-[#475569] shadow-[0_2px_10px_rgba(37,99,235,0.04)]">
          Verifying security session...
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen max-w-full overflow-x-hidden bg-[#F8FAFC] text-[#1E293B]">
      {/* Desktop / Tablet Collapsible Left Sidebar (hidden on < 768px) */}
      <motion.aside
        initial={false}
        animate={{ width: collapsed ? 76 : 240 }}
        transition={{ duration: 0.22, ease: "easeInOut" }}
        className="sticky top-0 z-30 hidden h-screen shrink-0 flex-col border-r border-[#E2E8F0] bg-[#FFFFFF] md:flex"
      >
        <div
          className={`flex h-16 items-center border-b border-[#E2E8F0] ${
            collapsed ? "justify-center px-2" : "justify-between px-4"
          }`}
        >
          <Link href="/" className="overflow-hidden focus:outline-none">
            <GuardRailLogo compact={collapsed} animate={false} />
          </Link>
          {!collapsed && (
            <button
              type="button"
              onClick={() => setCollapsed(true)}
              title="Collapse sidebar"
              className="rounded-xl p-1.5 text-[#475569] transition-colors hover:bg-[#EFF6FF] hover:text-[#2563EB]"
            >
              <PanelLeftClose className="h-4 w-4" strokeWidth={2.2} />
            </button>
          )}
        </div>

        {collapsed && (
          <div className="flex justify-center border-b border-[#E2E8F0] py-2.5">
            <button
              type="button"
              onClick={() => setCollapsed(false)}
              title="Expand sidebar"
              className="flex h-9 w-9 items-center justify-center rounded-xl text-[#475569] transition-colors hover:bg-[#EFF6FF] hover:text-[#2563EB]"
            >
              <PanelLeftOpen className="h-4 w-4" strokeWidth={2.2} />
            </button>
          </div>
        )}

        <nav className={`flex-1 space-y-2 ${collapsed ? "px-2 py-4" : "p-3"}`}>
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive =
              item.href === "/dashboard"
                ? pathname === "/dashboard"
                : pathname.startsWith(item.href);

            return (
              <div key={item.href} className="group relative flex items-center">
                {isActive && (
                  <motion.span
                    layoutId="sidebar-active-indicator"
                    className={`absolute ${
                      collapsed ? "-left-2" : "-left-3"
                    } h-6 w-1 rounded-r-full bg-blue-600`}
                    transition={{ type: "spring", stiffness: 380, damping: 28 }}
                  />
                )}

                <Link
                  href={item.href}
                  aria-label={item.label}
                  className={
                    collapsed
                      ? "mx-auto block focus:outline-none"
                      : "block w-full focus:outline-none"
                  }
                >
                  <motion.div
                    whileHover={{ scale: collapsed ? 1.06 : 1.015 }}
                    transition={{ type: "spring", stiffness: 420, damping: 25 }}
                    className={
                      collapsed
                        ? `flex h-12 w-12 items-center justify-center rounded-2xl transition-colors ${
                            isActive
                              ? "bg-gradient-to-br from-blue-600 to-blue-500 text-white shadow-lg shadow-blue-600/30 ring-1 ring-inset ring-white/30"
                              : "bg-[#F8FAFC] text-[#475569] hover:bg-[#EFF6FF] hover:text-[#2563EB]"
                          }`
                        : `flex items-center gap-3 rounded-2xl px-3 py-2.5 text-sm font-semibold transition-colors ${
                            isActive
                              ? "bg-gradient-to-br from-blue-600 to-blue-500 text-white shadow-lg shadow-blue-600/25 ring-1 ring-inset ring-white/30"
                              : "text-[#475569] hover:bg-[#F8FAFC] hover:text-[#1E293B]"
                          }`
                    }
                  >
                    {collapsed ? (
                      <Icon className="h-5 w-5" strokeWidth={2.3} />
                    ) : (
                      <>
                        <span
                          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${
                            isActive
                              ? "bg-white/20 text-white"
                              : item.inactiveBadge
                          }`}
                        >
                          <Icon className="h-4 w-4" strokeWidth={2.3} />
                        </span>
                        <span className="truncate">{item.label}</span>
                      </>
                    )}
                  </motion.div>
                </Link>

                {collapsed && (
                  <div className="pointer-events-none absolute left-full z-50 ml-3 hidden whitespace-nowrap rounded-xl bg-[#1E293B] px-3 py-1.5 text-xs font-semibold text-[#FFFFFF] shadow-lg shadow-slate-900/20 group-hover:block">
                    {item.label}
                  </div>
                )}
              </div>
            );
          })}
        </nav>

        <div className={`border-t border-[#E2E8F0] ${collapsed ? "px-2 py-3" : "p-3"}`}>
          <div className="group relative flex items-center">
            <motion.button
              type="button"
              onClick={() => void handleSignOut()}
              whileHover={{ scale: collapsed ? 1.06 : 1.015 }}
              transition={{ type: "spring", stiffness: 420, damping: 25 }}
              aria-label="Sign Out"
              className={
                collapsed
                  ? "mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F8FAFC] text-[#475569] transition-colors hover:bg-[#FFF1F2] hover:text-[#E11D48]"
                  : "flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-sm font-semibold text-[#475569] transition-colors hover:bg-[#FFF1F2] hover:text-[#E11D48]"
              }
            >
              {collapsed ? (
                <LogOut className="h-5 w-5" strokeWidth={2.3} />
              ) : (
                <>
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#F8FAFC] text-[#475569] group-hover:bg-[#FFF1F2] group-hover:text-[#E11D48]">
                    <LogOut className="h-4 w-4" strokeWidth={2.3} />
                  </span>
                  <span>Sign Out</span>
                </>
              )}
            </motion.button>

            {collapsed && (
              <div className="pointer-events-none absolute left-full z-50 ml-3 hidden whitespace-nowrap rounded-xl bg-[#1E293B] px-3 py-1.5 text-xs font-semibold text-[#FFFFFF] shadow-lg shadow-slate-900/20 group-hover:block">
                Sign Out
              </div>
            )}
          </div>
        </div>
      </motion.aside>

      {/* Main Content Workspace */}
      <div className="flex min-w-0 flex-1 flex-col bg-[#F8FAFC]">
        {/* Mobile Top Header (< 768px) */}
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur md:hidden">
          <Link href="/" className="focus:outline-none">
            <GuardRailLogo animate={false} />
          </Link>
          <div className="flex items-center gap-2">
            <span className="rounded-full border border-[#059669]/20 bg-[#ECFDF5] px-2 py-0.5 font-mono text-[10px] font-semibold text-[#059669]">
              LIVE
            </span>
            <button
              type="button"
              onClick={() => void handleSignOut()}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-1.5 text-xs font-semibold text-[#475569] hover:border-[#E11D48]/30 hover:bg-[#FFF1F2] hover:text-[#E11D48]"
            >
              <LogOut className="h-3.5 w-3.5" strokeWidth={2.2} />
              Sign Out
            </button>
          </div>
        </header>

        {/* Desktop / Tablet Top Header (>= 768px) */}
        <header className="sticky top-0 z-20 hidden h-16 items-center justify-between border-b border-[#E2E8F0] bg-[#FFFFFF]/95 px-6 backdrop-blur md:flex">
          <div className="flex items-center gap-3">
            <div>
              <h1 className="font-display text-lg font-bold text-[#1E293B]">
                {headerInfo.title}
              </h1>
              <p className="text-xs text-[#475569]">{headerInfo.subtitle}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#059669]/20 bg-[#ECFDF5] px-3 py-1 font-mono text-[11px] font-semibold text-[#059669]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#059669]" />
              Protected
            </span>
            <span className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-1 font-mono text-xs text-[#475569]">
              {istClock}
            </span>
          </div>
        </header>

        {/* Mobile Section Sub-header strip */}
        <div className="border-b border-[#E2E8F0] bg-white/70 px-4 py-2.5 md:hidden">
          <h1 className="font-display text-base font-bold text-[#1E293B]">
            {headerInfo.title}
          </h1>
          <p className="text-xs text-[#475569]">{headerInfo.subtitle}</p>
        </div>

        <main className="min-w-0 flex-1 p-4 pb-24 sm:p-6 md:pb-8">{children}</main>
      </div>

      {/* Fixed Mobile Bottom Navigation Dock (< 768px) */}
      <nav
        aria-label="Mobile Navigation"
        className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-4 border-t border-slate-200 bg-white/95 py-1.5 backdrop-blur md:hidden"
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive =
            item.href === "/dashboard"
              ? pathname === "/dashboard"
              : pathname.startsWith(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              className="flex flex-col items-center justify-center gap-1 px-1 py-1 focus:outline-none"
            >
              <span
                className={`flex h-8 w-12 items-center justify-center rounded-xl transition-colors ${
                  isActive
                    ? "bg-gradient-to-br from-blue-600 to-blue-500 text-white shadow-md shadow-blue-600/25"
                    : "text-[#475569]"
                }`}
              >
                <Icon className="h-4 w-4" strokeWidth={2.3} />
              </span>
              <span
                className={`text-[11px] font-semibold leading-none ${
                  isActive ? "text-[#2563EB]" : "text-[#475569]"
                }`}
              >
                {item.shortLabel}
              </span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
