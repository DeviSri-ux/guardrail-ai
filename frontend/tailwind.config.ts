import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        canvas: "#F8FAFC",
        surface: "#FFFFFF",
        brand: "#2563EB",
        "brand-hover": "#1D4ED8",
        "brand-soft": "#EFF6FF",
        ink: "#1E293B",
        muted: "#475569",
        hairline: "#E2E8F0",
        safe: "#059669",
        "safe-soft": "#ECFDF5",
        threat: "#E11D48",
        "threat-soft": "#FFF1F2",
        warn: "#D97706",
        "warn-soft": "#FFFBEB",
      },
      fontFamily: {
        sans: ['"Inter"', '"Plus Jakarta Sans"', "system-ui", "sans-serif"],
        display: ['"Plus Jakarta Sans"', '"Inter"', "system-ui", "sans-serif"],
        mono: ['"JetBrains Mono"', "ui-monospace", "SFMono-Regular", "monospace"],
      },
      boxShadow: {
        xs: "0 2px 10px rgba(37, 99, 235, 0.04)",
      },
    },
  },
  plugins: [],
};

export default config;
