import { NextRequest, NextResponse } from "next/server";
import { supabase, isSupabaseConfigured } from "@/lib/supabase";
import { MOCK_BUNDESLIGA_TEAMS, MOCK_STANDINGS, MOCK_SCORERS, generateMockMatchesForTeam } from "@/lib/mock-data";
import { DEFAULT_LEAGUE_CODE } from "@/lib/constants";

const CACHE_TTL_SECONDS = 3600; // 1 hour

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const league = searchParams.get("league") || DEFAULT_LEAGUE_CODE;
  const apiKey = process.env.FOOTBALL_DATA_API_KEY;

  try {
    // 1. Check Supabase Cache if available
    if (isSupabaseConfigured && supabase) {
      const { data: cachedStandings } = await supabase
        .from("league_standings")
        .select("*")
        .eq("league_code", league)
        .single();

      if (cachedStandings && cachedStandings.data) {
        const cacheAgeSeconds = (Date.now() - new Date(cachedStandings.updated_at).getTime()) / 1000;
        if (cacheAgeSeconds < CACHE_TTL_SECONDS) {
          return NextResponse.json({
            source: "supabase_cache",
            standings: cachedStandings.data,
            teams: cachedStandings.data.teams || MOCK_BUNDESLIGA_TEAMS,
            matches: cachedStandings.data.matches || [],
            scorers: cachedStandings.data.scorers || MOCK_SCORERS,
          });
        }
      }
    }

    // 2. If API Key is configured, attempt fetch from Football-Data.org
    if (apiKey) {
      const headers = { "X-Auth-Token": apiKey };
      const [standingsRes, matchesRes, scorersRes] = await Promise.allSettled([
        fetch(`https://api.football-data.org/v4/competitions/${league}/standings`, { headers, next: { revalidate: 3600 } }),
        fetch(`https://api.football-data.org/v4/competitions/${league}/matches`, { headers, next: { revalidate: 3600 } }),
        fetch(`https://api.football-data.org/v4/competitions/${league}/scorers`, { headers, next: { revalidate: 3600 } }),
      ]);

      if (
        standingsRes.status === "fulfilled" &&
        standingsRes.value.ok &&
        matchesRes.status === "fulfilled" &&
        matchesRes.value.ok
      ) {
        const standingsData = await standingsRes.value.json();
        const matchesData = await matchesRes.value.json();
        const scorersData = scorersRes.status === "fulfilled" && scorersRes.value.ok ? await scorersRes.value.json() : { scorers: [] };

        const standings = standingsData.standings?.[0]?.table || [];
        const matches = matchesData.matches || [];
        const scorers = scorersData.scorers || [];

        // Extract teams
        const teamsMap = new Map();
        for (const row of standings) {
          if (row.team && !teamsMap.has(row.team.id)) {
            teamsMap.set(row.team.id, row.team);
          }
        }
        const teams = Array.from(teamsMap.values());

        // Cache into Supabase if configured
        if (isSupabaseConfigured && supabase) {
          supabase
            .from("league_standings")
            .upsert({
              league_code: league,
              season_year: 2024,
              data: { table: standings, teams, matches, scorers },
              updated_at: new Date().toISOString(),
            })
            .then(() => {});
        }

        return NextResponse.json({
          source: "live_api",
          standings,
          teams,
          matches,
          scorers,
        });
      }
    }

    // 3. Graceful fallback with mock data (handles rate limits / offline dev)
    const teams = MOCK_BUNDESLIGA_TEAMS;
    const allMatches = teams.flatMap((t) => generateMockMatchesForTeam(t));
    // Deduplicate matches
    const uniqueMatches = Array.from(new Map(allMatches.map((m) => [m.id, m])).values());

    return NextResponse.json({
      source: "fallback_cache",
      standings: MOCK_STANDINGS,
      teams,
      matches: uniqueMatches,
      scorers: MOCK_SCORERS,
    });
  } catch (error) {
    console.error("Football API error:", error);
    return NextResponse.json(
      {
        source: "emergency_fallback",
        standings: MOCK_STANDINGS,
        teams: MOCK_BUNDESLIGA_TEAMS,
        matches: [],
        scorers: MOCK_SCORERS,
      },
      { status: 200 }
    );
  }
}
