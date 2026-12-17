"""Football-Data.org v4 & YouTube Data API v3 client with Supabase cache & mock fallback."""
from __future__ import annotations

import html
import logging
import time
from concurrent.futures import ThreadPoolExecutor
from typing import Any

import requests
from django.conf import settings

from .mock_data import (
    MAX_SEASON,
    MIN_SEASON,
    SUPPORTED_LEAGUES,
    get_mock_football_data,
    get_mock_highlights,
)
from .supabase_cache import (
    get_highlights_cache,
    get_league_cache,
    set_highlights_cache,
    set_league_cache,
)

logger = logging.getLogger(__name__)

FOOTBALL_DATA_BASE_URL = "https://api.football-data.org/v4"
YOUTUBE_SEARCH_URL = "https://www.googleapis.com/youtube/v3/search"

# Fast in-process cache to protect rate limits when Supabase writes are unavailable
_MEMORY_LEAGUE_CACHE: dict[tuple[str, int], tuple[float, dict[str, Any]]] = {}


def _is_valid_api_key(value: str | None) -> bool:
    if not value:
        return False
    cleaned = value.strip()
    return bool(cleaned) and not cleaned.startswith("your_")


def _season_label(season: int) -> str:
    return f"{season} / {season + 1}"


def _extract_teams_from_standings(standings: list[dict[str, Any]]) -> list[dict[str, Any]]:
    teams: list[dict[str, Any]] = []
    seen: set[int] = set()
    for row in standings:
        team = row.get("team")
        if team and team.get("id") not in seen:
            seen.add(team["id"])
            teams.append(team)
    return teams


def _normalize_team(raw: dict[str, Any]) -> dict[str, Any]:
    tid = raw.get("id")
    return {
        "id": tid,
        "name": raw.get("name") or raw.get("shortName") or "",
        "shortName": raw.get("shortName") or raw.get("name") or "",
        "tla": raw.get("tla") or "",
        "crest": raw.get("crest") or (f"https://crests.football-data.org/{tid}.png" if tid else ""),
    }


def _normalize_standings(raw_standings: list[dict[str, Any]]) -> list[dict[str, Any]]:
    total_table: list[dict[str, Any]] = []
    for block in raw_standings:
        if block.get("type") == "TOTAL":
            total_table = block.get("table", [])
            break
    if not total_table and raw_standings:
        total_table = raw_standings[0].get("table", [])

    normalized: list[dict[str, Any]] = []
    for row in total_table:
        normalized.append(
            {
                "position": row.get("position", 0),
                "team": _normalize_team(row.get("team", {})),
                "playedGames": row.get("playedGames", 0),
                "won": row.get("won", 0),
                "draw": row.get("draw", 0),
                "lost": row.get("lost", 0),
                "points": row.get("points", 0),
                "goalsFor": row.get("goalsFor", 0),
                "goalsAgainst": row.get("goalsAgainst", 0),
                "goalDifference": row.get("goalDifference", 0),
                "form": row.get("form") or "",
            }
        )
    return normalized


def _normalize_matches(raw_matches: list[dict[str, Any]]) -> list[dict[str, Any]]:
    normalized: list[dict[str, Any]] = []
    for m in raw_matches:
        score = m.get("score") or {}
        ft = score.get("fullTime") or {}
        ht = score.get("halfTime") or {}
        normalized.append(
            {
                "id": m.get("id"),
                "utcDate": m.get("utcDate"),
                "status": m.get("status"),
                "matchday": m.get("matchday"),
                "homeTeam": _normalize_team(m.get("homeTeam", {})),
                "awayTeam": _normalize_team(m.get("awayTeam", {})),
                "score": {
                    "winner": score.get("winner"),
                    "fullTime": {"home": ft.get("home"), "away": ft.get("away")},
                    "halfTime": {"home": ht.get("home"), "away": ht.get("away")},
                },
            }
        )
    return normalized


def _normalize_scorers(raw_scorers: list[dict[str, Any]]) -> list[dict[str, Any]]:
    normalized: list[dict[str, Any]] = []
    for item in raw_scorers:
        player = item.get("player") or {}
        normalized.append(
            {
                "player": {
                    "id": player.get("id"),
                    "name": player.get("name"),
                    "nationality": player.get("nationality") or "",
                },
                "team": _normalize_team(item.get("team", {})),
                "goals": item.get("goals") or 0,
                "assists": item.get("assists") or 0,
            }
        )
    return normalized


def fetch_football_data(
    league: str = "PL", season: int = 2026, force_refresh: bool = False
) -> dict[str, Any]:
    """Fetch league standings, matches, and scorers with memory + Supabase cache and mock fallback."""
    league_code = league.upper()
    if league_code not in SUPPORTED_LEAGUES:
        raise ValueError(f"Unsupported league '{league}'. Choose from {', '.join(SUPPORTED_LEAGUES)}.")
    if not (MIN_SEASON <= season <= MAX_SEASON):
        raise ValueError(f"Season must be between {MIN_SEASON} and {MAX_SEASON}.")

    # 1. Check in-process memory cache first (0ms)
    cache_ttl = 300 if season >= 2026 else 86400
    mem_key = (league_code, season)
    mem_entry = None if force_refresh else _MEMORY_LEAGUE_CACHE.get(mem_key)
    if mem_entry and (time.time() - mem_entry[0]) <= cache_ttl:
        return mem_entry[1]

    # 2. Check Supabase cache (5 min TTL for active season, 24h for historical)
    cached = None if force_refresh else get_league_cache(league_code, season, max_age_seconds=cache_ttl)
    if cached and cached.get("standings") and cached.get("matches"):
        standings = cached["standings"]
        payload = {
            "source": "supabase_cache",
            "league": league_code,
            "season": season,
            "seasonLabel": _season_label(season),
            "teams": _extract_teams_from_standings(standings),
            "standings": standings,
            "matches": cached["matches"],
            "scorers": cached.get("scorers", []),
        }
        _MEMORY_LEAGUE_CACHE[mem_key] = (time.time(), payload)
        return payload

    # 3. Try Football-Data.org v4 in parallel if API key is configured
    api_key = getattr(settings, "FOOTBALL_DATA_API_KEY", "")
    fallback_reason = "missing_api_key"
    if _is_valid_api_key(api_key):
        headers = {"X-Auth-Token": api_key.strip()}
        params = {"season": season}
        try:
            with ThreadPoolExecutor(max_workers=3) as pool:
                s_fut = pool.submit(
                    requests.get,
                    f"{FOOTBALL_DATA_BASE_URL}/competitions/{league_code}/standings",
                    headers=headers,
                    params=params,
                    timeout=8,
                )
                m_fut = pool.submit(
                    requests.get,
                    f"{FOOTBALL_DATA_BASE_URL}/competitions/{league_code}/matches",
                    headers=headers,
                    params=params,
                    timeout=8,
                )
                sc_fut = pool.submit(
                    requests.get,
                    f"{FOOTBALL_DATA_BASE_URL}/competitions/{league_code}/scorers",
                    headers=headers,
                    params={"season": season, "limit": 20},
                    timeout=8,
                )
                s_resp = s_fut.result()
                m_resp = m_fut.result()
                sc_resp = sc_fut.result()

            if s_resp.ok and m_resp.ok:
                standings = _normalize_standings(s_resp.json().get("standings", []))
                matches = _normalize_matches(m_resp.json().get("matches", []))
                scorers = (
                    _normalize_scorers(sc_resp.json().get("scorers", []))
                    if sc_resp.ok
                    else []
                )
                if standings and matches:
                    set_league_cache(league_code, season, standings, matches, scorers)
                    payload = {
                        "source": "live_api",
                        "league": league_code,
                        "season": season,
                        "seasonLabel": _season_label(season),
                        "teams": _extract_teams_from_standings(standings),
                        "standings": standings,
                        "matches": matches,
                        "scorers": scorers,
                    }
                    _MEMORY_LEAGUE_CACHE[mem_key] = (time.time(), payload)
                    return payload
                fallback_reason = "empty_upstream_payload"
            else:
                fallback_reason = f"upstream_http_{s_resp.status_code}_{m_resp.status_code}"
        except requests.RequestException as exc:
            fallback_reason = f"upstream_exception_{type(exc).__name__}"
            logger.warning(
                "Football-Data API request failed for %s %s: %s",
                league_code,
                season,
                exc,
            )

    # 4. Rescue with stale real memory or Supabase cache before falling back to mock data
    if mem_entry:
        rescued = dict(mem_entry[1])
        rescued["fallbackReason"] = fallback_reason
        return rescued

    stale_cached = get_league_cache(league_code, season, ignore_ttl=True)
    if stale_cached and stale_cached.get("standings") and stale_cached.get("matches"):
        standings = stale_cached["standings"]
        return {
            "source": "supabase_cache",
            "league": league_code,
            "season": season,
            "seasonLabel": _season_label(season),
            "teams": _extract_teams_from_standings(standings),
            "standings": standings,
            "matches": stale_cached["matches"],
            "scorers": stale_cached.get("scorers", []),
            "fallbackReason": fallback_reason,
        }

    # 5. Graceful fallback to deterministic mock generator
    fallback_payload = get_mock_football_data(league_code, season)
    fallback_payload["fallbackReason"] = fallback_reason
    return fallback_payload


def fetch_team_highlights(team_name: str, season: int = 2026) -> dict[str, Any]:
    """Fetch highlight videos from Supabase cache, YouTube Data API v3, or fallback."""
    cleaned_team = team_name.strip()
    if not cleaned_team:
        raise ValueError("Query parameter 'team' is required.")

    # 1. Check Supabase cache first
    cached_videos = get_highlights_cache(cleaned_team, season)
    if cached_videos is not None:
        return {
            "source": "supabase_cache",
            "videos": cached_videos,
        }

    # 2. Try YouTube Data API v3 (only verified embeddable videos)
    api_key = getattr(settings, "YOUTUBE_API_KEY", "")
    if _is_valid_api_key(api_key):
        query = f"{cleaned_team} {season} {season + 1} match highlights"
        banned = ("fifa", "eafc", "ea fc", "career mode", "gameplay", "pes ", "efootball", "simulation")
        try:
            resp = requests.get(
                YOUTUBE_SEARCH_URL,
                params={
                    "part": "snippet",
                    "q": query,
                    "type": "video",
                    "videoEmbeddable": "true",
                    "videoSyndicated": "true",
                    "maxResults": 15,
                    "key": api_key,
                },
                timeout=8,
            )
            if resp.ok:
                items = resp.json().get("items", [])
                candidates: list[dict[str, Any]] = []
                for item in items:
                    vid_id = (item.get("id") or {}).get("videoId")
                    snippet = item.get("snippet") or {}
                    raw_title = html.unescape(snippet.get("title", ""))
                    if not vid_id or any(b in raw_title.lower() for b in banned):
                        continue
                    thumbs = snippet.get("thumbnails") or {}
                    thumb_url = (
                        (thumbs.get("high") or {}).get("url")
                        or (thumbs.get("medium") or {}).get("url")
                        or (thumbs.get("default") or {}).get("url")
                        or ""
                    )
                    candidates.append(
                        {
                            "id": vid_id,
                            "title": raw_title,
                            "thumbnail": thumb_url,
                            "channelTitle": html.unescape(snippet.get("channelTitle", "")),
                            "publishedAt": snippet.get("publishedAt", ""),
                        }
                    )

                # Verify actual embeddability via videos.list (costs 1 quota unit)
                embeddable_ids: set[str] | None = None
                if candidates:
                    v_resp = requests.get(
                        "https://www.googleapis.com/youtube/v3/videos",
                        params={
                            "part": "status",
                            "id": ",".join(c["id"] for c in candidates),
                            "key": api_key,
                        },
                        timeout=8,
                    )
                    if v_resp.ok:
                        embeddable_ids = {
                            v["id"]
                            for v in v_resp.json().get("items", [])
                            if (v.get("status") or {}).get("embeddable") is True
                            and (v.get("status") or {}).get("privacyStatus") == "public"
                        }

                videos = [
                    c for c in candidates
                    if embeddable_ids is None or c["id"] in embeddable_ids
                ][:6]

                if videos:
                    set_highlights_cache(cleaned_team, season, videos)
                    return {
                        "source": "live_api",
                        "videos": videos,
                    }
        except requests.RequestException as exc:
            logger.warning(
                "YouTube API request failed for %s %s: %s",
                cleaned_team,
                season,
                exc,
            )

    # 3. Graceful fallback
    return {
        "source": "fallback_cache",
        "videos": get_mock_highlights(cleaned_team, season),
    }
