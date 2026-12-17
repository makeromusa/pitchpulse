"""DRF views for PitchPulse API endpoints."""
from __future__ import annotations

from django.conf import settings
from rest_framework import status
from rest_framework.decorators import api_view
from rest_framework.request import Request
from rest_framework.response import Response

from .services.football_client import _is_valid_api_key, fetch_football_data, fetch_team_highlights
from .services.wrapped_engine import compute_team_wrapped


def _parse_season(raw_season: str | None, default: int = 2026) -> int:
    if raw_season is None or raw_season == "":
        return default
    try:
        return int(raw_season)
    except ValueError as exc:
        raise ValueError("Query parameter 'season' must be an integer.") from exc


@api_view(["GET"])
def health_view(request: Request) -> Response:
    """Health check endpoint with safe integration readiness flags."""
    return Response({
        "status": "ok",
        "service": "pitchpulse-api",
        "integrations": {
            "footballData": _is_valid_api_key(getattr(settings, "FOOTBALL_DATA_API_KEY", "")),
            "supabase": _is_valid_api_key(getattr(settings, "SUPABASE_URL", ""))
            and (
                _is_valid_api_key(getattr(settings, "SUPABASE_SERVICE_ROLE_KEY", ""))
                or _is_valid_api_key(getattr(settings, "SUPABASE_ANON_KEY", ""))
            ),
            "youtube": _is_valid_api_key(getattr(settings, "YOUTUBE_API_KEY", "")),
        },
    })


@api_view(["GET"])
def football_view(request: Request) -> Response:
    """Return league teams, standings, matches, and top scorers."""
    league = request.query_params.get("league", "PL").strip().upper() or "PL"
    force_refresh = request.query_params.get("refresh", "").lower() in {"1", "true", "yes"}
    try:
        season = _parse_season(request.query_params.get("season"))
        payload = fetch_football_data(league=league, season=season, force_refresh=force_refresh)
    except ValueError as exc:
        return Response({"detail": str(exc)}, status=status.HTTP_400_BAD_REQUEST)
    response = Response(payload)
    if payload.get("source") in {"live_api", "supabase_cache"} and not force_refresh:
        response["Cache-Control"] = "public, s-maxage=300, stale-while-revalidate=600"
    else:
        response["Cache-Control"] = "no-store"
    return response


@api_view(["GET"])
def wrapped_view(request: Request) -> Response:
    """Compute server-side TeamWrappedStats for a club and season."""
    league = request.query_params.get("league", "PL").strip().upper() or "PL"
    team = request.query_params.get("team")
    try:
        season = _parse_season(request.query_params.get("season"))
        football_data = fetch_football_data(league=league, season=season)
        wrapped = compute_team_wrapped(football_data, team_query=team)
    except ValueError as exc:
        return Response({"detail": str(exc)}, status=status.HTTP_400_BAD_REQUEST)
    payload = wrapped.to_dict()
    payload["source"] = football_data.get("source", "fallback_cache")
    return Response(payload)


@api_view(["GET"])
def highlights_view(request: Request) -> Response:
    """Return YouTube or fallback highlight videos for a team and season."""
    team = request.query_params.get("team", "")
    try:
        season = _parse_season(request.query_params.get("season"))
        payload = fetch_team_highlights(team_name=team, season=season)
    except ValueError as exc:
        return Response({"detail": str(exc)}, status=status.HTTP_400_BAD_REQUEST)
    response = Response(payload)
    if payload.get("source") in {"live_api", "supabase_cache"}:
        response["Cache-Control"] = "public, s-maxage=3600, stale-while-revalidate=7200"
    return response
