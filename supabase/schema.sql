-- Supabase Schema for Football Wrapped

-- 1. Cache for League Standings
CREATE TABLE IF NOT EXISTS public.league_standings (
  league_code TEXT PRIMARY KEY,
  season_year INTEGER NOT NULL,
  data JSONB NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 2. Cache for League Matches
CREATE TABLE IF NOT EXISTS public.league_matches (
  league_code TEXT PRIMARY KEY,
  matches JSONB NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 3. Cache for Top Scorers
CREATE TABLE IF NOT EXISTS public.league_scorers (
  league_code TEXT PRIMARY KEY,
  scorers JSONB NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 4. Cache for YouTube Video Highlights (Guards 10,000 unit daily quota)
CREATE TABLE IF NOT EXISTS public.team_highlights (
  team_name TEXT PRIMARY KEY,
  videos JSONB NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 5. Saved User Wrapped Stories
CREATE TABLE IF NOT EXISTS public.user_wrapped (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  team_name TEXT NOT NULL,
  league_code TEXT NOT NULL,
  season_label TEXT NOT NULL,
  stats_summary JSONB NOT NULL,
  archetype TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Row Level Security (RLS) policies
ALTER TABLE public.league_standings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.league_matches ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.league_scorers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.team_highlights ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_wrapped ENABLE ROW LEVEL SECURITY;

-- Allow public read access to cached data
CREATE POLICY "Public read cached standings" ON public.league_standings FOR SELECT USING (true);
CREATE POLICY "Public read cached matches" ON public.league_matches FOR SELECT USING (true);
CREATE POLICY "Public read cached scorers" ON public.league_scorers FOR SELECT USING (true);
CREATE POLICY "Public read cached highlights" ON public.team_highlights FOR SELECT USING (true);
CREATE POLICY "Public read user wrapped" ON public.user_wrapped FOR SELECT USING (true);
CREATE POLICY "Public insert user wrapped" ON public.user_wrapped FOR INSERT WITH CHECK (true);
