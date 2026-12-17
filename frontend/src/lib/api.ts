import { FootballResponse, HighlightsResponse, LeagueCode, WrappedStats } from '../types/football';
import { computeClubWrapped } from './wrappedEngine';

async function fetchJson<T>(url: string): Promise<T> {
  const response = await fetch(url, {
    headers: { Accept: 'application/json' },
  });
  if (!response.ok) {
    const contentType = response.headers.get('content-type') || '';
    if (contentType.includes('application/json')) {
      const payload = await response.json().catch(() => null);
      const detail = payload?.detail || payload?.error || response.statusText;
      throw new Error(`API ${response.status}: ${detail}`);
    }
    throw new Error(`API ${response.status}: ${response.statusText || 'Request failed'}`);
  }
  return response.json() as Promise<T>;
}

const FOOTBALL_CACHE_TTL_MS = 5 * 60 * 1000;
const footballCache = new Map<string, { ts: number; data: FootballResponse }>();
const highlightsCache = new Map<string, HighlightsResponse>();

export function getCachedFootballData(league: LeagueCode, season: number): FootballResponse | null {
  const key = `${league}:${season}`;
  const entry = footballCache.get(key);
  if (!entry) return null;
  if (Date.now() - entry.ts > FOOTBALL_CACHE_TTL_MS) {
    footballCache.delete(key);
    return null;
  }
  return entry.data;
}

export async function fetchFootballData(league: LeagueCode, season: number): Promise<FootballResponse> {
  const cached = getCachedFootballData(league, season);
  if (cached) return cached;

  const params = new URLSearchParams({ league, season: String(season) });
  const data = await fetchJson<FootballResponse>(`/api/football/?${params.toString()}`);
  if (data.source === 'live_api' || data.source === 'supabase_cache') {
    footballCache.set(`${league}:${season}`, { ts: Date.now(), data });
  }
  return data;
}

export async function fetchWrappedStats(
  league: LeagueCode,
  season: number,
  teamName: string,
  footballData?: FootballResponse
): Promise<WrappedStats> {
  const local = footballData ? computeClubWrapped(footballData, teamName) : null;
  const params = new URLSearchParams({ league, season: String(season), team: teamName });

  try {
    const remote = await fetchJson<Partial<WrappedStats>>(`/api/wrapped/?${params.toString()}`);
    if (local) {
      return {
        ...local,
        ...remote,
        team: remote.team ?? local.team,
        archetype: remote.archetype ?? local.archetype,
        timeline: Array.isArray(remote.timeline) && remote.timeline.length > 0 ? remote.timeline : local.timeline,
        homeRecord: remote.homeRecord ?? local.homeRecord,
        awayRecord: remote.awayRecord ?? local.awayRecord,
        last5Form: Array.isArray(remote.last5Form) && remote.last5Form.length > 0 ? remote.last5Form : local.last5Form,
      };
    }
    return remote as WrappedStats;
  } catch {
    if (local) return local;
    throw new Error('Unable to compute club wrapped analytics.');
  }
}

export async function fetchHighlights(teamName: string, season: number): Promise<HighlightsResponse> {
  const key = `${teamName}:${season}`;
  const cached = highlightsCache.get(key);
  if (cached) return cached;

  const params = new URLSearchParams({ team: teamName, season: String(season) });
  const data = await fetchJson<HighlightsResponse>(`/api/highlights/?${params.toString()}`);
  if (data.videos && data.videos.length > 0) {
    highlightsCache.set(key, data);
  }
  return data;
}
