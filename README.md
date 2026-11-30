# GuardRail AI

**Real-Time LLM Prompt Injection Firewall, Data Leak Prevention (DLP), & Cyber Forensics Platform** built for banks, fintechs, and enterprise chatbots.

## Monorepo Structure

```text
guardrail-ai/
├── backend/                  # Python 3.11+ FastAPI Firewall, DLP, Forensics & Rate Limiter
│   ├── main.py
│   ├── scanner.py
│   ├── forensics.py
│   ├── rate_limiter.py
│   ├── database.py
│   ├── models.py
│   └── requirements.txt
├── frontend/                 # Next.js 14 App Router, Tailwind CSS, Framer Motion, Recharts
├── scripts/                  # Cross-platform setup & unified runner helpers
├── supabase_schema.sql       # PostgreSQL schema for Supabase persistence
├── setup.bat / setup.sh      # Automated environment & dependency installers
└── package.json              # Root concurrent runner (`npm run setup`, `npm run dev`)
```

## Quick Start (Zero Friction)

1. **Automated Setup** (creates `backend/.venv`, installs Python & Node dependencies, generates `.env` files):
   ```bash
   npm run setup
   ```
   *(Or run `setup.bat` on Windows / `./setup.sh` on macOS/Linux.)*

2. **Launch Both Backend (`:8000`) and Frontend (`:3000`) Simultaneously:**
   ```bash
   npm run dev
   ```

3. **Optional Configuration:**
   - **Gemini Free Tier AI Engine:** Add `GEMINI_API_KEY=...` in `backend/.env` (works immediately with deterministic local heuristic fallback even without a key).
   - **Supabase Persistence & SSO:** Run `supabase_schema.sql` in your Supabase SQL Editor and populate `backend/.env` and `frontend/.env.local` (or use the built-in **One-Click Demo Admin Login** on `/login`).
