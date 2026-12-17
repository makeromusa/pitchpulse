# PitchPulse

European football analytics platform covering the top five leagues (Premier League, Bundesliga, La Liga, Serie A, Ligue 1) across 12 seasons (2015/16 through 2026/27). Built with a Django REST Framework backend, a React + Bootstrap 5 frontend, Supabase PostgreSQL caching, and Vercel deployment.

Live deployment: https://pitchpulse-alpha.vercel.app

---

## Architecture

```
Browser (React 19 + Vite + Bootstrap 5)
  |
  +-- Client-side analytics & 5-minute in-memory league cache
  |
  v
Vercel Edge CDN (Cache-Control: s-maxage=300, stale-while-revalidate=600)
  |
  v
Django 5 + DRF Serverless API (/api/index.py -> backend/analytics/)
  |
  +---> In-process memory cache (0ms warm hit)
  +---> Supabase PostgreSQL cache (5m active TTL, 24h historical TTL, stale rescue)
  +---> Parallel upstream fetch (ThreadPoolExecutor):
          - Football-Data.org v4 (standings, matches, scorers)
          - YouTube Data API v3 (embeddable match highlights)
```

### Design Decisions

1. **Multi-layer caching & rate-limit resilience**
   Football-Data.org free keys allow 10 requests/minute, and each league load requires 3 upstream calls (`standings`, `matches`, `scorers`). PitchPulse fetches those 3 endpoints concurrently via `ThreadPoolExecutor`, caches normalized payloads at four layers (browser memory, Vercel Edge CDN, Django worker memory, and Supabase PostgreSQL), and rescues `429` or transient upstream errors by serving stale cached PostgreSQL data before falling back to deterministic mock fixtures.
2. **Zero-latency club switching & client-side analytics**
   Once a league payload is loaded, club selection, Head-to-Head comparisons, SVG trajectory charts, and the 8-slide Season Wrapped summary run in the browser with zero additional API roundtrips.
3. **Strict match-status separation**
   Upcoming (`SCHEDULED`) fixtures are excluded from win/loss/points/PPG calculations so mid-season tables and projections remain accurate.
4. **Embeddable video verification**
   YouTube highlight searches filter out gaming/simulation content and verify `status.embeddable === true` and `status.privacyStatus === "public"` via `/youtube/v3/videos` before caching results in Supabase.

---

## Tech Stack

| Layer | Technology |
| :--- | :--- |
| Frontend | React 19, TypeScript, Vite 6, Bootstrap 5, React-Bootstrap, Motion, Lucide React |
| Backend | Python 3.12, Django 5, Django REST Framework, `django-cors-headers`, Gunicorn |
| Database / Cache | Supabase (PostgreSQL with Row Level Security) |
| External APIs | Football-Data.org API v4, YouTube Data API v3 |
| Hosting | Vercel (Static CDN for `frontend/dist`, Python WSGI serverless function for `/api/*`) |

---

## Repository Layout

```
.
├── api/
│   └── index.py                         # Vercel WSGI entrypoint
├── backend/
│   ├── analytics/
│   │   ├── services/
│   │   │   ├── football_client.py       # Parallel API client + cache orchestration
│   │   │   ├── mock_data.py             # Deterministic multi-season fallback generator
│   │   │   ├── supabase_cache.py        # Supabase read/write + stale rescue layer
│   │   │   └── wrapped_engine.py        # Server-side club telemetry & archetype engine
│   │   ├── tests.py                     # Unit tests for endpoints & analytics math
│   │   ├── urls.py
│   │   └── views.py                     # DRF views + CDN Cache-Control headers
│   ├── pitchpulse_api/
│   │   ├── settings.py
│   │   ├── urls.py
│   │   └── wsgi.py
│   ├── manage.py
│   └── requirements.txt
├── docs/
│   └── api-contract.md                  # REST API contract
├── frontend/
│   ├── src/
│   │   ├── components/                  # Navbar, Dashboard, Charts, Standings, H2H, Highlights, Wrapped
│   │   ├── lib/                         # API client, club color themes, client wrapped engine
│   │   ├── styles/theme.css             # Dark broadcast theme layered on Bootstrap 5
│   │   ├── types/football.ts
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── index.html
│   ├── package.json
│   ├── tsconfig.json
│   └── vite.config.ts
├── supabase/
│   └── schema.sql                       # PostgreSQL tables & RLS policies
├── .env.example
├── requirements.txt                     # Root Python dependencies for Vercel runtime
└── vercel.json                          # Monorepo build & rewrite configuration
```

---

## API Endpoints

See [`docs/api-contract.md`](docs/api-contract.md) for full schemas.

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health/` | Service health and integration readiness flags (`footballData`, `supabase`, `youtube`). |
| `GET` | `/api/football/?league=PL&season=2026` | Standings, teams, matches (with half-time scores), and top scorers. Supports `?refresh=1`. |
| `GET` | `/api/wrapped/?league=PL&season=2026&team=...` | Server-computed club analytics, streaks, half-time splits, and archetype. |
| `GET` | `/api/highlights/?team=...&season=2026` | Verified embeddable YouTube highlight videos for a club and season. |

Supported `league` codes: `PL` (Premier League), `BL1` (Bundesliga), `PD` (La Liga), `SA` (Serie A), `FL1` (Ligue 1).  
Supported `season` range: `2015` (2015/16) through `2026` (2026/27).

---

## Local Development

### Prerequisites

- Python 3.12+
- Node.js 20+ and npm

### 1. Environment Variables

Copy `.env.example` to `.env` in the repository root:

```env
DJANGO_SECRET_KEY=replace-with-random-secret
DJANGO_DEBUG=True
DJANGO_ALLOWED_HOSTS=localhost,127.0.0.1,.vercel.app
CORS_ALLOWED_ORIGINS=http://localhost:5173,http://127.0.0.1:5173

SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key

FOOTBALL_DATA_API_KEY=your_football_data_api_key
YOUTUBE_API_KEY=your_youtube_api_key
```

Run [`supabase/schema.sql`](supabase/schema.sql) in the Supabase SQL Editor to create the cache tables and RLS policies. Without external keys, the backend falls back cleanly to the deterministic dataset.

### 2. Run the Backend (Django)

```bash
cd backend
python -m venv .venv
# Windows: .venv\Scripts\activate
# macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
python manage.py runserver 8001
```

### 3. Run the Frontend (React + Vite)

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`. Vite proxies `/api/*` requests to the Django server on `http://127.0.0.1:8001`.

---

## Testing & Verification

### Backend Unit Tests

```bash
cd backend
python manage.py check
python manage.py test analytics --verbosity=2
```

### Frontend Type Check & Production Build

```bash
cd frontend
npm run build
```

(`npm run build` runs `tsc` with `strict`, `noUnusedLocals`, and `noUnusedParameters` enabled before bundling with Vite.)

---

## Deployment (Vercel)

1. Import the repository in Vercel with the **Root Directory** set to the repository root (`.`).
2. `vercel.json` builds `frontend/` into `frontend/dist` and routes `/api/*` to `api/index.py`.
3. Set `FOOTBALL_DATA_API_KEY`, `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `YOUTUBE_API_KEY`, `DJANGO_SECRET_KEY`, `DJANGO_DEBUG=False`, and `DJANGO_ALLOWED_HOSTS=.vercel.app` in **Project Settings -> Environment Variables**.
