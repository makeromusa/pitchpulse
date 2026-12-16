"""Football-Data.org v4 & YouTube Data API v3 client with Supabase cache & mock fallback."""
from __future__ import annotations

import logging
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


def fetch_football_data(league: str = "BL1", season: int = 2026) -> dict[str, Any]:
    """Fetch league standings, matches, and scorers with Supabase cache and mock fallback."""
    league_code = league.upper()
    if league_code not in SUPPORTED_LEAGUES:
        raise ValueError(f"Unsupported league '{league}'. Choose from {', '.join(SUPPORTED_LEAGUES)}.")
    if not (MIN_SEASON <= season <= MAX_SEASON):
        raise ValueError(f"Season must be between {MIN_SEASON} and {MAX_SEASON}.")

    # 1. Check Supabase cache first
    cached = get_league_cache(league_code, season)
    if cached and cached.get("standings") and cached.get("matches"):
        standings = cached["standings"]
        return {
            "source": "supabase_cache",
            "league": league_code,
            "season": season,
            "seasonLabel": _season_label(season),
            "teams": _extract_teams_from_standings(standings),
            "standings": standings,
            "matches": cached["matches"],
            "scorers": cached.get("scorers", []),
        }

    # 2. Try Football-Data.org v4 if API key is configured
    api_key = getattr(settings, "FOOTBALL_DATA_API_KEY", "")
    fallback_reason = "missing_api_key"
    if _is_valid_api_key(api_key):
        headers = {"X-Auth-Token": api_key.strip()}
        params = {"season": season}
        try:
            s_resp = requests.get(
                f"{FOOTBALL_DATA_BASE_URL}/competitions/{league_code}/standings",
                headers=headers,
                params=params,
                timeout=8,
            )
            m_resp = requests.get(
                f"{FOOTBALL_DATA_BASE_URL}/competitions/{league_code}/matches",
                headers=headers,
                params=params,
                timeout=8,
            )
            sc_resp = requests.get(
                f"{FOOTBALL_DATA_BASE_URL}/competitions/{league_code}/scorers",
                headers=headers,
                params=params,
                timeout=8,
            )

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
                    return {
                        "source": "live_api",
                        "league": league_code,
                        "season": season,
                        "seasonLabel": _season_label(season),
                        "teams": _extract_teams_from_standings(standings),
                        "standings": standings,
                        "matches": matches,
                        "scorers": scorers,
                    }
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

    # 3. Graceful fallback to deterministic mock generator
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

    # 2. Try YouTube Data API v3
    api_key = getattr(settings, "YOUTUBE_API_KEY", "")
    if _is_valid_api_key(api_key):
        query = f"{cleaned_team} {season} {season + 1} match highlights official"
        try:
            resp = requests.get(
                YOUTUBE_SEARCH_URL,
                params={
                    "part": "snippet",
                    "q": query,
                    "type": "video",
                    "maxResults": 6,
                    "key": api_key,
                },
                timeout=8,
            )
            if resp.ok:
                items = resp.json().get("items", [])
                videos: list[dict[str, Any]] = []
                for item in items:
                    vid_id = (item.get("id") or {}).get("videoId")
                    snippet = item.get("snippet") or {}
                    thumbs = snippet.get("thumbnails") or {}
                    thumb_url = (
                        (thumbs.get("high") or {}).get("url")
                        or (thumbs.get("medium") or {}).get("url")
                        or (thumbs.get("default") or {}).get("url")
                        or ""
                    )
                    if vid_id:
                        videos.append(
                            {
                                "id": vid_id,
                                "title": snippet.get("title", ""),
                                "thumbnail": thumb_url,
                                "channelTitle": snippet.get("channelTitle", ""),
                                "publishedAt": snippet.get("publishedAt", ""),
                            }
                        )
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
