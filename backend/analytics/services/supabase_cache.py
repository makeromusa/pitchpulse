"""Supabase caching helper with safe no-op fallback when unconfigured."""
from __future__ import annotations

import logging
from datetime import datetime, timedelta, timezone
from typing import Any

from django.conf import settings

logger = logging.getLogger(__name__)

_PLACEHOLDER_PREFIXES = ("your_", "https://your-project")


def _is_configured_value(value: str | None) -> bool:
    if not value:
        return False
    cleaned = value.strip()
    if not cleaned:
        return False
    return not any(cleaned.startswith(prefix) for prefix in _PLACEHOLDER_PREFIXES)


def _get_client():
    """Return an initialized Supabase client or None if unconfigured."""
    url = getattr(settings, "SUPABASE_URL", "")
    key = getattr(settings, "SUPABASE_SERVICE_ROLE_KEY", "") or getattr(
        settings, "SUPABASE_ANON_KEY", ""
    )
    if not (_is_configured_value(url) and _is_configured_value(key)):
        return None
    try:
        from supabase import create_client

        return create_client(url, key)
    except Exception as exc:  # pragma: no cover - defensive guard
        logger.warning("Failed to initialize Supabase client: %s", exc)
        return None


def _is_fresh(updated_at_raw: str | None, max_age_seconds: int) -> bool:
    if not updated_at_raw:
        return False
    try:
        parsed = datetime.fromisoformat(updated_at_raw.replace("Z", "+00:00"))
        if parsed.tzinfo is None:
            parsed = parsed.replace(tzinfo=timezone.utc)
        return datetime.now(timezone.utc) - parsed <= timedelta(seconds=max_age_seconds)
    except ValueError:
        return False


def _cache_key(league_code: str, season: int) -> str:
    return f"{league_code.upper()}_{season}"


def get_league_cache(
    league_code: str, season: int, max_age_seconds: int = 3600, ignore_ttl: bool = False
) -> dict[str, Any] | None:
    """Fetch cached standings, matches, and scorers from Supabase if fresh."""
    client = _get_client()
    if client is None:
        return None

    key = _cache_key(league_code, season)
    try:
        standings_res = (
            client.table("league_standings")
            .select("data, season_year, updated_at")
            .eq("league_code", key)
            .limit(1)
            .execute()
        )
        matches_res = (
            client.table("league_matches")
            .select("matches, updated_at")
            .eq("league_code", key)
            .limit(1)
            .execute()
        )
        scorers_res = (
            client.table("league_scorers")
            .select("scorers, updated_at")
            .eq("league_code", key)
            .limit(1)
            .execute()
        )

        s_rows = standings_res.data or []
        m_rows = matches_res.data or []
        sc_rows = scorers_res.data or []
        if not (s_rows and m_rows and sc_rows):
            return None

        if not ignore_ttl and not (
            _is_fresh(s_rows[0].get("updated_at"), max_age_seconds)
            and _is_fresh(m_rows[0].get("updated_at"), max_age_seconds)
            and _is_fresh(sc_rows[0].get("updated_at"), max_age_seconds)
        ):
            return None

        return {
            "standings": s_rows[0].get("data") or [],
            "matches": m_rows[0].get("matches") or [],
            "scorers": sc_rows[0].get("scorers") or [],
        }
    except Exception as exc:
        logger.warning("Supabase get_league_cache failed for %s: %s", key, exc)
        return None


def set_league_cache(
    league_code: str,
    season: int,
    standings: list[dict[str, Any]],
    matches: list[dict[str, Any]],
    scorers: list[dict[str, Any]],
) -> bool:
    """Persist standings, matches, and scorers into Supabase cache."""
    client = _get_client()
    if client is None:
        return False

    key = _cache_key(league_code, season)
    now_iso = datetime.now(timezone.utc).isoformat()
    try:
        client.table("league_standings").upsert(
            {
                "league_code": key,
                "season_year": season,
                "data": standings,
                "updated_at": now_iso,
            },
            on_conflict="league_code",
        ).execute()

        client.table("league_matches").upsert(
            {
                "league_code": key,
                "matches": matches,
                "updated_at": now_iso,
            },
            on_conflict="league_code",
        ).execute()

        client.table("league_scorers").upsert(
            {
                "league_code": key,
                "scorers": scorers,
                "updated_at": now_iso,
            },
            on_conflict="league_code",
        ).execute()
        return True
    except Exception as exc:
        logger.warning("Supabase set_league_cache failed for %s: %s", key, exc)
        return False


def get_highlights_cache(
    team_name: str, season: int, max_age_seconds: int = 86400
) -> list[dict[str, Any]] | None:
    """Fetch cached YouTube highlight videos for a team and season."""
    client = _get_client()
    if client is None:
        return None

    key = f"{team_name}_{season}_embed_v2"
    try:
        res = (
            client.table("team_highlights")
            .select("videos, updated_at")
            .eq("team_name", key)
            .limit(1)
            .execute()
        )
        rows = res.data or []
        if not rows or not _is_fresh(rows[0].get("updated_at"), max_age_seconds):
            return None
        return rows[0].get("videos") or []
    except Exception as exc:
        logger.warning("Supabase get_highlights_cache failed for %s: %s", key, exc)
        return None


def set_highlights_cache(
    team_name: str, season: int, videos: list[dict[str, Any]]
) -> bool:
    """Persist YouTube highlight videos into Supabase cache."""
    client = _get_client()
    if client is None:
        return False

    key = f"{team_name}_{season}_embed_v2"
    now_iso = datetime.now(timezone.utc).isoformat()
    try:
        client.table("team_highlights").upsert(
            {
                "team_name": key,
                "videos": videos,
                "updated_at": now_iso,
            },
            on_conflict="team_name",
        ).execute()
        return True
    except Exception as exc:
        logger.warning("Supabase set_highlights_cache failed for %s: %s", key, exc)
        return False
