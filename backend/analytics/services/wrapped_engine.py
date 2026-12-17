"""Server-side Python analytics engine for TeamWrappedStats."""
from __future__ import annotations

from dataclasses import asdict, dataclass
from typing import Any


@dataclass
class TeamWrappedStats:
    """Structured Wrapped analytics payload for a single club and season."""

    team: dict[str, Any]
    league: str
    season: int
    seasonLabel: str
    position: int
    playedGames: int
    won: int
    draw: int
    lost: int
    points: int
    goalsFor: int
    goalsAgainst: int
    goalDifference: int
    cleanSheets: int
    ppg: float
    homePpg: float
    awayPpg: float
    projectedPoints: int
    attackRank: int
    defenseRank: int
    streaks: dict[str, Any]
    halfTimeSplits: dict[str, Any]
    comebackWins: int
    pointsDroppedFromHtLeads: int
    biggestWin: dict[str, Any] | None
    toughestDefeat: dict[str, Any] | None
    recentForm: list[str]
    timeline: list[dict[str, Any]]
    topScorer: dict[str, Any] | None
    archetype: dict[str, str]
    scheduledMatches: int

    def to_dict(self) -> dict[str, Any]:
        return asdict(self)


def _match_involves_team(match: dict[str, Any], team_id: int) -> bool:
    return (
        match.get("homeTeam", {}).get("id") == team_id
        or match.get("awayTeam", {}).get("id") == team_id
    )


def _is_finished_with_score(match: dict[str, Any]) -> bool:
    if match.get("status") != "FINISHED":
        return False
    ft = match.get("score", {}).get("fullTime", {})
    return ft.get("home") is not None and ft.get("away") is not None


def _resolve_team(
    standings: list[dict[str, Any]],
    teams: list[dict[str, Any]],
    team_query: str | None,
) -> dict[str, Any] | None:
    if not team_query:
        if standings:
            return standings[0]["team"]
        return teams[0] if teams else None

    q = team_query.strip().lower()
    candidates = [row["team"] for row in standings] if standings else teams

    # Exact match on id, name, shortName, or tla
    for team in candidates:
        if (
            str(team.get("id", "")).lower() == q
            or team.get("name", "").lower() == q
            or team.get("shortName", "").lower() == q
            or team.get("tla", "").lower() == q
        ):
            return team

    # Substring fallback
    for team in candidates:
        if q in team.get("name", "").lower() or q in team.get("shortName", "").lower():
            return team

    return None


def _compute_ranks(
    standings: list[dict[str, Any]], team_id: int
) -> tuple[int, int, int]:
    """Return (position, attack_rank, defense_rank) from league standings."""
    if not standings:
        return 1, 1, 1

    position = next(
        (row.get("position", idx + 1) for idx, row in enumerate(standings) if row["team"]["id"] == team_id),
        1,
    )
    attack_sorted = sorted(
        standings,
        key=lambda r: (-r.get("goalsFor", 0), r["team"].get("name", "")),
    )
    defense_sorted = sorted(
        standings,
        key=lambda r: (r.get("goalsAgainst", 0), r["team"].get("name", "")),
    )
    attack_rank = next(
        (idx + 1 for idx, r in enumerate(attack_sorted) if r["team"]["id"] == team_id),
        1,
    )
    defense_rank = next(
        (idx + 1 for idx, r in enumerate(defense_sorted) if r["team"]["id"] == team_id),
        1,
    )
    return position, attack_rank, defense_rank


def _classify_archetype(
    ppg: float,
    comeback_wins: int,
    attack_rank: int,
    defense_rank: int,
    second_half_for: int,
    first_half_for: int,
    clean_sheets: int,
    played: int,
) -> dict[str, str]:
    if ppg >= 2.2 and attack_rank <= 2 and defense_rank <= 2:
        return {
            "name": "Relentless Juggernaut",
            "tagline": "Elite at both ends of the pitch with title-winning pace.",
            "badge": "Dominant",
        }
    if comeback_wins >= 2:
        return {
            "name": "Comeback Kings",
            "tagline": "Never beaten at half-time; thrives when chasing the game.",
            "badge": "Resilient",
        }
    if defense_rank <= 2 and played > 0 and clean_sheets / played >= 0.35:
        return {
            "name": "Fortress Defense",
            "tagline": "Built on clean sheets, compact lines, and ruthless control.",
            "badge": "Ironclad",
        }
    if second_half_for > first_half_for * 1.35 and second_half_for >= 8:
        return {
            "name": "Second-Half Surge",
            "tagline": "Wears opponents down and finishes matches at full throttle.",
            "badge": "Finisher",
        }
    if attack_rank <= 2:
        return {
            "name": "Goal Machine",
            "tagline": "High-octane attacking football that overwhelms backlines.",
            "badge": "Explosive",
        }
    if ppg >= 1.6:
        return {
            "name": "Clinical Contender",
            "tagline": "Consistent matchday execution keeping pace near the top.",
            "badge": "Steady",
        }
    return {
        "name": "Tactical Challenger",
        "tagline": "Scrappy, adaptable, and dangerous in key moments.",
        "badge": "Challenger",
    }


def compute_team_wrapped(
    football_data: dict[str, Any], team_query: str | None = None
) -> TeamWrappedStats:
    """Compute full TeamWrappedStats for a club from league football data."""
    standings = football_data.get("standings", [])
    teams = football_data.get("teams", [])
    matches = football_data.get("matches", [])
    scorers = football_data.get("scorers", [])

    team = _resolve_team(standings, teams, team_query)
    if team is None:
        raise ValueError(f"Team '{team_query}' not found in league {football_data.get('league')}.")

    team_id = team["id"]
    team_matches = [m for m in matches if _match_involves_team(m, team_id)]
    team_matches.sort(key=lambda m: (m.get("matchday", 0), m.get("utcDate", "")))

    finished_matches = [m for m in team_matches if _is_finished_with_score(m)]
    scheduled_count = sum(1 for m in team_matches if m.get("status") == "SCHEDULED")

    won = draw = lost = points = 0
    goals_for = goals_against = clean_sheets = 0
    home_pts = home_played = away_pts = away_played = 0

    fh_for = fh_against = sh_for = sh_against = 0
    ht_lead = {"wins": 0, "draws": 0, "losses": 0}
    ht_draw = {"wins": 0, "draws": 0, "losses": 0}
    ht_trail = {"wins": 0, "draws": 0, "losses": 0}
    comeback_wins = 0
    points_dropped_ht_leads = 0

    cur_win = max_win = 0
    cur_unbeaten = max_unbeaten = 0
    cur_scoring = max_scoring = 0
    last_result: str | None = None
    cur_streak_count = 0

    biggest_win: dict[str, Any] | None = None
    toughest_defeat: dict[str, Any] | None = None
    timeline: list[dict[str, Any]] = []
    results: list[str] = []

    for match in finished_matches:
        is_home = match["homeTeam"]["id"] == team_id
        opponent = match["awayTeam"] if is_home else match["homeTeam"]
        ft = match["score"]["fullTime"]
        ht = match["score"].get("halfTime") or {}

        gf = int(ft["home"] if is_home else ft["away"])
        ga = int(ft["away"] if is_home else ft["home"])

        ht_gf_raw = ht.get("home" if is_home else "away")
        ht_ga_raw = ht.get("away" if is_home else "home")
        ht_gf = int(ht_gf_raw) if ht_gf_raw is not None else 0
        ht_ga = int(ht_ga_raw) if ht_ga_raw is not None else 0

        goals_for += gf
        goals_against += ga
        if ga == 0:
            clean_sheets += 1

        fh_for += ht_gf
        fh_against += ht_ga
        sh_for += max(0, gf - ht_gf)
        sh_against += max(0, ga - ht_ga)

        if gf > ga:
            res = "W"
            pts = 3
            won += 1
            cur_win += 1
            cur_unbeaten += 1
            max_win = max(max_win, cur_win)
            max_unbeaten = max(max_unbeaten, cur_unbeaten)
            diff = gf - ga
            if biggest_win is None or diff > biggest_win["goalDiff"] or (
                diff == biggest_win["goalDiff"] and gf > biggest_win["goalsFor"]
            ):
                biggest_win = {
                    "matchday": match.get("matchday"),
                    "opponent": opponent.get("name"),
                    "score": f"{gf}-{ga}",
                    "goalDiff": diff,
                    "goalsFor": gf,
                    "isHome": is_home,
                }
        elif gf == ga:
            res = "D"
            pts = 1
            draw += 1
            cur_win = 0
            cur_unbeaten += 1
            max_unbeaten = max(max_unbeaten, cur_unbeaten)
        else:
            res = "L"
            pts = 0
            lost += 1
            cur_win = 0
            cur_unbeaten = 0
            diff = ga - gf
            if toughest_defeat is None or diff > toughest_defeat["goalDiff"] or (
                diff == toughest_defeat["goalDiff"] and ga > toughest_defeat["goalsAgainst"]
            ):
                toughest_defeat = {
                    "matchday": match.get("matchday"),
                    "opponent": opponent.get("name"),
                    "score": f"{gf}-{ga}",
                    "goalDiff": diff,
                    "goalsAgainst": ga,
                    "isHome": is_home,
                }

        if gf > 0:
            cur_scoring += 1
            max_scoring = max(max_scoring, cur_scoring)
        else:
            cur_scoring = 0

        if res == last_result:
            cur_streak_count += 1
        else:
            last_result = res
            cur_streak_count = 1

        points += pts
        if is_home:
            home_played += 1
            home_pts += pts
        else:
            away_played += 1
            away_pts += pts

        # Half-time state tracking
        outcome_key = "wins" if res == "W" else ("draws" if res == "D" else "losses")
        if ht_gf > ht_ga:
            ht_lead[outcome_key] += 1
            if res == "D":
                points_dropped_ht_leads += 2
            elif res == "L":
                points_dropped_ht_leads += 3
        elif ht_gf == ht_ga:
            ht_draw[outcome_key] += 1
        else:
            ht_trail[outcome_key] += 1
            if res == "W":
                comeback_wins += 1

        results.append(res)
        timeline.append(
            {
                "matchday": match.get("matchday"),
                "date": match.get("utcDate"),
                "opponent": opponent.get("shortName") or opponent.get("name"),
                "opponentFullName": opponent.get("name"),
                "opponentCrest": opponent.get("crest"),
                "isHome": is_home,
                "goalsFor": gf,
                "goalsAgainst": ga,
                "halfTimeFor": ht_gf,
                "halfTimeAgainst": ht_ga,
                "result": res,
                "points": pts,
                "cumulativePoints": points,
            }
        )

    played = len(finished_matches)
    ppg = round(points / played, 2) if played else 0.0
    home_ppg = round(home_pts / home_played, 2) if home_played else 0.0
    away_ppg = round(away_pts / away_played, 2) if away_played else 0.0
    total_season_games = max(played + scheduled_count, played)
    projected_points = round(ppg * total_season_games) if played else 0

    position, attack_rank, defense_rank = _compute_ranks(standings, team_id)

    top_scorer = next(
        (s for s in scorers if s.get("team", {}).get("id") == team_id),
        None,
    )

    archetype = _classify_archetype(
        ppg=ppg,
        comeback_wins=comeback_wins,
        attack_rank=attack_rank,
        defense_rank=defense_rank,
        second_half_for=sh_for,
        first_half_for=fh_for,
        clean_sheets=clean_sheets,
        played=played,
    )

    return TeamWrappedStats(
        team=team,
        league=football_data.get("league", "BL1"),
        season=int(football_data.get("season", 2026)),
        seasonLabel=football_data.get("seasonLabel", "2026 / 2027"),
        position=position,
        playedGames=played,
        won=won,
        draw=draw,
        lost=lost,
        points=points,
        goalsFor=goals_for,
        goalsAgainst=goals_against,
        goalDifference=goals_for - goals_against,
        cleanSheets=clean_sheets,
        ppg=ppg,
        homePpg=home_ppg,
        awayPpg=away_ppg,
        projectedPoints=projected_points,
        attackRank=attack_rank,
        defenseRank=defense_rank,
        streaks={
            "longestWinStreak": max_win,
            "longestUnbeatenStreak": max_unbeaten,
            "longestScoringStreak": max_scoring,
            "currentStreak": {"type": last_result, "count": cur_streak_count},
        },
        halfTimeSplits={
            "firstHalfGoalsFor": fh_for,
            "firstHalfGoalsAgainst": fh_against,
            "secondHalfGoalsFor": sh_for,
            "secondHalfGoalsAgainst": sh_against,
            "leadingAtHalfTime": ht_lead,
            "drawingAtHalfTime": ht_draw,
            "trailingAtHalfTime": ht_trail,
        },
        comebackWins=comeback_wins,
        pointsDroppedFromHtLeads=points_dropped_ht_leads,
        biggestWin=biggest_win,
        toughestDefeat=toughest_defeat,
        recentForm=results[-5:],
        timeline=timeline,
        topScorer=top_scorer,
        archetype=archetype,
        scheduledMatches=scheduled_count,
    )
