# ⚽ PitchPulse — European Football Intelligence

A full-stack European football analytics platform and season retrospective engine built with **Django + Django REST Framework**, **React + Vite + Bootstrap 5**, **Supabase (PostgreSQL)**, and configured for **Vercel**.

---

## 🌟 Core Capabilities

- **Dynamic Multi-Season Coverage (2015/16 – 2026/27):** Switch seamlessly across 12 seasons and Europe's top five leagues (Bundesliga, Premier League, La Liga, Serie A, Ligue 1).
- **Interactive Season Trajectory & Half-by-Half DNA:** Hoverable SVG cumulative points & goal-difference charts, matchday result strips, and 1st-half vs. 2nd-half tactical splits (including comeback wins and points dropped from half-time leads).
- **Head-to-Head & Club Comparison:** Benchmark any club side-by-side against any league rival across PPG, win rate, attack/defense output, shutouts, unbeaten runs, and direct season meetings.
- **Season Wrapped Story Reel:** 8-slide animated retrospective with dynamic club color theming, keyboard/auto-advance controls, confetti, and 1080×1350 PNG summary card export.
- **Supabase Caching Layer:** Shields external Football-Data.org (v4) and YouTube Data API (v3) rate limits and quotas in PostgreSQL.

---

## 🏗️ Architecture

```
PitchPulse/
├── backend/                    # Django + DRF API & Python analytics engine
│   ├── pitchpulse_api/         # Django project settings, URLs, WSGI
│   ├── analytics/              # REST endpoints (/api/football/, /api/wrapped/, /api/highlights/)
│   │   └── services/           # Supabase cache, Football-Data/YouTube client, Wrapped engine
│   └── requirements.txt
├── frontend/                   # React + Vite + Bootstrap 5 UI
│   ├── src/components/         # Bootstrap navbar, Dashboard, Charts, H2H, Standings, Wrapped Modal
│   ├── src/lib/                # API client, club color themes, client fallback engine
│   └── src/styles/theme.css    # Dark broadcast theme layered on Bootstrap 5
├── api/index.py                # Vercel Python WSGI entrypoint
├── supabase/schema.sql         # PostgreSQL schema & RLS policies
├── docs/api-contract.md        # Shared REST API specification
└── vercel.json                 # Vercel monorepo routing & build config
```

---

## 🚀 Local Development

### 1. Backend (Django)
```bash
cd backend
python -m venv .venv
# Windows: .venv\Scripts\activate  |  macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
python manage.py runserver 8000
```

### 2. Frontend (React + Bootstrap 5)
```bash
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173` (Vite proxies `/api/*` to Django on `http://127.0.0.1:8000`).

### 3. Environment Variables
Copy `.env.example` to `.env` (or `.env.local`) and configure:
- `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`
- `FOOTBALL_DATA_API_KEY`
- `YOUTUBE_API_KEY`

Run [`supabase/schema.sql`](supabase/schema.sql) in your Supabase SQL Editor to create the cache tables.
