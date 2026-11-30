import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "GuardRail AI | Real-Time LLM Prompt Injection Firewall & Cyber Forensics",
  description:
    "Enterprise LLM Prompt Injection Firewall, Data Leak Prevention (DLP), and Cyber Forensics Platform for banking and fintech.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen max-w-full overflow-x-hidden bg-[#F8FAFC] text-[#1E293B] font-sans antialiased">
        {children}
      </body>
    </html>
  );
}
