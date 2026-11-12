# ⚽ Football Wrapped ("Bundesliga Wrapped")

An interactive European football analytics platform and Spotify-Wrapped-style season story generator built with **Next.js 15**, **Tailwind CSS**, **Supabase (PostgreSQL)**, and deployed on **Vercel**.

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new)
[![Author](https://img.shields.io/badge/Author-Asman_Makero_Musa-blue)](https://makeromusa.me)
[![Tech Stack](https://img.shields.io/badge/Stack-Next.js_15_•_Tailwind_•_Supabase-emerald)](#-architecture--stack)

---

## 🌟 What Makes This 10/10

Unlike basic stat tables, **Football Wrapped** delivers an authentic retrospective experience:

- 🎬 **Interactive "Spotify-Wrapped" Story Reel:** Step-through animated story slides with season milestones, home/away splits, highest high vs. lowest low, club archetype persona, and confetti celebrations.
- 🛡️ **Zero Unplayed Match Glitches:** Completed fixtures (`FINISHED`) are strictly separated from upcoming matches (`SCHEDULED`), fixing math calculation errors where future games were counted as losses.
- ⚡ **Supabase Quota Shield:** Football-Data.org limits free keys to 10 requests/minute, and YouTube limits projects to 10,000 units/day. Data is persisted and cached in Supabase PostgreSQL, keeping external API consumption near zero.
- 📊 **Pro Football Dashboard:** Form guide badges (`W` `D` `L`), European qualification zones (UCL, UEL, Relegation), top scorers leaderboard, and lazy-loaded YouTube match recaps.
- 🌍 **Multi-League Coverage:** Supports Bundesliga (🇩🇪), Premier League (🏴󠁧󠁢󠁥󠁮󠁧󠁿), La Liga (🇪🇸), Serie A (🇮🇹), and Ligue 1 (🇫🇷).

---

## 🏗️ Architecture & Stack

```
                    ┌──────────────────────────────────────────────┐
                    │               VERCEL EDGE / CDN              │
                    └──────────────────────┬───────────────────────┘
                                           │
                    ┌──────────────────────▼───────────────────────┐
                    │      Next.js 15 (App Router, React 19)       │
                    │      TypeScript • Tailwind CSS • Motion      │
                    └──────────────┬───────────────────────────────┘
                                   │
                ┌──────────────────┴──────────────────┐
                │                                     │
    ┌───────────▼───────────┐             ┌───────────▼───────────┐
    │     SUPABASE (DB)     │             │     EXTERNAL APIs     │
    │  - PostgreSQL Cache   │◄────────────┤  - Football-Data.org  │
    │  - Rate-limit shield  │  Cron / ISR └─ (10 req/min limit)   │
    │  - User Wrapped saves │             │  - YouTube Data v3    │
    └───────────────────────┘             └───────────────────────┘
```

---

## 🚀 Getting Started

### 1. Clone the repository
```bash
git clone https://github.com/makeromusa/bundesliga.git
cd bundesliga
```

### 2. Install dependencies
```bash
pnpm install
# or
npm install
```

### 3. Setup Environment Variables
Copy `.env.example` to `.env.local`:
```bash
cp .env.example .env.local
```
Fill in your credentials:
```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
FOOTBALL_DATA_API_KEY=your_football_data_key
YOUTUBE_API_KEY=your_youtube_key
```

*(Note: The app includes automatic high-fidelity fallback caching, so it will run immediately even before configuring API keys).*

### 4. Supabase Database Setup (Optional)
Run the migration script located in [`supabase/schema.sql`](supabase/schema.sql) in your Supabase SQL Editor.

### 5. Run Development Server
```bash
pnpm dev
# or
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 🚢 Deploy to Vercel

Push to GitHub and connect the repository in Vercel. Set the environment variables in your Vercel Project Settings. Zero custom build config required!
