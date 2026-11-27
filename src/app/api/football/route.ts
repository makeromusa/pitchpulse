import { NextRequest, NextResponse } from "next/server";
import { supabaseServer as supabase, isSupabaseConfigured } from "@/lib/supabase";
import { getLeagueFallbackData } from "@/lib/mock-data";
import { DEFAULT_LEAGUE_CODE, DEFAULT_SEASON_YEAR } from "@/lib/constants";

const CACHE_TTL_SECONDS = 3600; // 1 hour (historical seasons could be cached longer)

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const league = searchParams.get("league") || DEFAULT_LEAGUE_CODE;
  const seasonParam = Number(searchParams.get("season"));
  const season =
    Number.isFinite(seasonParam) && seasonParam >= 2015 && seasonParam <= 2026
      ? seasonParam
      : DEFAULT_SEASON_YEAR;
  const cacheKey = `${league}:${season}`;
  const apiKey = process.env.FOOTBALL_DATA_API_KEY;

  try {
    // 1. Check Supabase Cache if available
    if (isSupabaseConfigured && supabase) {
      const { data: cachedStandings } = await supabase
        .from("league_standings")
        .select("*")
        .eq("league_code", cacheKey)
        .single();

      if (cachedStandings && cachedStandings.data) {
        const cacheAgeSeconds = (Date.now() - new Date(cachedStandings.updated_at).getTime()) / 1000;
        // Historical seasons (< 2026) don't change, so serve indefinitely from cache
        if (season < DEFAULT_SEASON_YEAR || cacheAgeSeconds < CACHE_TTL_SECONDS) {
          const fallback = getLeagueFallbackData(league, season);
          return NextResponse.json({
            source: "supabase_cache",
            season,
            standings: cachedStandings.data.table || fallback.standings,
            teams: cachedStandings.data.teams || fallback.teams,
            matches: cachedStandings.data.matches || fallback.matches,
            scorers: cachedStandings.data.scorers || fallback.scorers,
          });
        }
      }
    }

    // 2. If API Key is configured, attempt fetch from Football-Data.org
    if (apiKey) {
      const headers = { "X-Auth-Token": apiKey };
      const [standingsRes, matchesRes, scorersRes] = await Promise.allSettled([
        fetch(`https://api.football-data.org/v4/competitions/${league}/standings?season=${season}`, {
          headers,
          next: { revalidate: 3600 },
        }),
        fetch(`https://api.football-data.org/v4/competitions/${league}/matches?season=${season}`, {
          headers,
          next: { revalidate: 3600 },
        }),
        fetch(`https://api.football-data.org/v4/competitions/${league}/scorers?season=${season}`, {
          headers,
          next: { revalidate: 3600 },
        }),
      ]);

      if (
        standingsRes.status === "fulfilled" &&
        standingsRes.value.ok &&
        matchesRes.status === "fulfilled" &&
        matchesRes.value.ok
      ) {
        const standingsData = await standingsRes.value.json();
        const matchesData = await matchesRes.value.json();
        const scorersData =
          scorersRes.status === "fulfilled" && scorersRes.value.ok
            ? await scorersRes.value.json()
            : { scorers: [] };

        const standings = standingsData.standings?.[0]?.table || [];
        const matches = matchesData.matches || [];
        const scorers = scorersData.scorers || [];

        const teamsMap = new Map();
        for (const row of standings) {
          if (row.team && !teamsMap.has(row.team.id)) {
            teamsMap.set(row.team.id, row.team);
          }
        }
        const teams = Array.from(teamsMap.values());

        if (isSupabaseConfigured && supabase) {
          supabase
            .from("league_standings")
            .upsert({
              league_code: cacheKey,
              season_year: season,
              data: { table: standings, teams, matches, scorers },
              updated_at: new Date().toISOString(),
            })
            .then(() => {});
        }

        return NextResponse.json({
          source: "live_api",
          season,
          standings,
          teams,
          matches,
          scorers,
        });
      }
    }

    // 3. Graceful multi-league, multi-season fallback
    const fallback = getLeagueFallbackData(league, season);
    return NextResponse.json({
      source: "fallback_cache",
      season,
      ...fallback,
    });
  } catch (error) {
    console.error("Football API error:", error);
    const fallback = getLeagueFallbackData(league, season);
    return NextResponse.json(
      {
        source: "emergency_fallback",
        season,
        ...fallback,
      },
      { status: 200 }
    );
  }
}
