"""Deterministic multi-league, multi-season football mock data generator."""
from __future__ import annotations

import hashlib
import random
from datetime import datetime, timedelta, timezone
from typing import Any

SUPPORTED_LEAGUES = ("BL1", "PL", "PD", "SA", "FL1")
MIN_SEASON = 2015
MAX_SEASON = 2026


def _crest(team_id: int) -> str:
    return f"https://crests.football-data.org/{team_id}.png"


def _team(
    team_id: int, name: str, short_name: str, tla: str, strength: float
) -> dict[str, Any]:
    return {
        "id": team_id,
        "name": name,
        "shortName": short_name,
        "tla": tla,
        "crest": _crest(team_id),
        "_strength": strength,
    }


LEAGUE_CLUBS: dict[str, list[dict[str, Any]]] = {
    "BL1": [
        _team(5, "FC Bayern München", "Bayern", "FCB", 1.35),
        _team(4, "Borussia Dortmund", "Dortmund", "BVB", 1.15),
        _team(721, "RB Leipzig", "Leipzig", "RBL", 1.12),
        _team(3, "Bayer 04 Leverkusen", "Leverkusen", "B04", 1.22),
        _team(19, "Eintracht Frankfurt", "Frankfurt", "SGE", 1.02),
        _team(10, "VfB Stuttgart", "Stuttgart", "VFB", 1.05),
        _team(17, "SC Freiburg", "Freiburg", "SCF", 0.94),
        _team(11, "VfL Wolfsburg", "Wolfsburg", "WOB", 0.90),
    ],
    "PL": [
        _team(57, "Arsenal FC", "Arsenal", "ARS", 1.28),
        _team(65, "Manchester City FC", "Man City", "MCI", 1.32),
        _team(64, "Liverpool FC", "Liverpool", "LIV", 1.30),
        _team(61, "Chelsea FC", "Chelsea", "CHE", 1.12),
        _team(66, "Manchester United FC", "Man United", "MUN", 1.04),
        _team(73, "Tottenham Hotspur FC", "Tottenham", "TOT", 1.06),
        _team(67, "Newcastle United FC", "Newcastle", "NEW", 1.08),
        _team(58, "Aston Villa FC", "Aston Villa", "AVL", 1.10),
    ],
    "PD": [
        _team(86, "Real Madrid CF", "Real Madrid", "RMA", 1.35),
        _team(81, "FC Barcelona", "Barcelona", "FCB", 1.30),
        _team(78, "Club Atlético de Madrid", "Atlético", "ATM", 1.18),
        _team(77, "Athletic Club", "Athletic", "ATH", 1.06),
        _team(92, "Real Sociedad de Fútbol", "Real Sociedad", "RSO", 1.02),
        _team(94, "Villarreal CF", "Villarreal", "VIL", 1.04),
        _team(90, "Real Betis Balompié", "Real Betis", "BET", 0.96),
        _team(559, "Sevilla FC", "Sevilla", "SEV", 0.94),
    ],
    "SA": [
        _team(108, "FC Internazionale Milano", "Inter", "INT", 1.30),
        _team(98, "AC Milan", "Milan", "MIL", 1.16),
        _team(109, "Juventus FC", "Juventus", "JUV", 1.18),
        _team(113, "SSC Napoli", "Napoli", "NAP", 1.22),
        _team(100, "AS Roma", "Roma", "ROM", 1.04),
        _team(102, "Atalanta BC", "Atalanta", "ATA", 1.14),
        _team(110, "SS Lazio", "Lazio", "LAZ", 1.03),
        _team(99, "ACF Fiorentina", "Fiorentina", "FIO", 0.98),
    ],
    "FL1": [
        _team(524, "Paris Saint-Germain FC", "PSG", "PSG", 1.38),
        _team(516, "Olympique de Marseille", "Marseille", "OM", 1.14),
        _team(548, "AS Monaco FC", "Monaco", "ASM", 1.16),
        _team(523, "Olympique Lyonnais", "Lyon", "OL", 1.06),
        _team(521, "LOSC Lille", "Lille", "LIL", 1.10),
        _team(522, "OGC Nice", "Nice", "NIC", 1.00),
        _team(529, "Stade Rennais FC", "Rennes", "REN", 0.98),
        _team(546, "RC Lens", "Lens", "RCL", 1.02),
    ],
}

LEAGUE_SCORERS: dict[str, list[tuple[int, str, str, int]]] = {
    "BL1": [
        (101, "Harry Kane", "England", 5),
        (102, "Serhou Guirassy", "Guinea", 4),
        (103, "Florian Wirtz", "Germany", 3),
        (104, "Benjamin Šeško", "Slovenia", 721),
        (105, "Omar Marmoush", "Egypt", 19),
        (106, "Deniz Undav", "Germany", 10),
        (107, "Jamal Musiala", "Germany", 5),
        (108, "Vincenzo Grifo", "Italy", 17),
    ],
    "PL": [
        (201, "Erling Haaland", "Norway", 65),
        (202, "Mohamed Salah", "Egypt", 64),
        (203, "Bukayo Saka", "England", 57),
        (204, "Cole Palmer", "England", 61),
        (205, "Alexander Isak", "Sweden", 67),
        (206, "Ollie Watkins", "England", 58),
        (207, "Son Heung-min", "South Korea", 73),
        (208, "Bruno Fernandes", "Portugal", 66),
    ],
    "PD": [
        (301, "Kylian Mbappé", "France", 86),
        (302, "Robert Lewandowski", "Poland", 81),
        (303, "Vinícius Júnior", "Brazil", 86),
        (304, "Lamine Yamal", "Spain", 81),
        (305, "Antoine Griezmann", "France", 78),
        (306, "Nico Williams", "Spain", 77),
        (307, "Takefusa Kubo", "Japan", 92),
        (308, "Álex Baena", "Spain", 94),
    ],
    "SA": [
        (401, "Lautaro Martínez", "Argentina", 108),
        (402, "Marcus Thuram", "France", 108),
        (403, "Dušan Vlahović", "Serbia", 109),
        (404, "Romelu Lukaku", "Belgium", 113),
        (405, "Ademola Lookman", "Nigeria", 102),
        (406, "Rafael Leão", "Portugal", 98),
        (407, "Paulo Dybala", "Argentina", 100),
        (408, "Moise Kean", "Italy", 99),
    ],
    "FL1": [
        (501, "Ousmane Dembélé", "France", 524),
        (502, "Bradley Barcola", "France", 524),
        (503, "Mason Greenwood", "England", 516),
        (504, "Jonathan David", "Canada", 521),
        (505, "Alexandre Lacazette", "France", 523),
        (506, "Breel Embolo", "Switzerland", 548),
        (507, "Evann Guessand", "Ivory Coast", 522),
        (508, "Arnaud Kalimuendo", "France", 529),
    ],
}


def _seed_rng(key: str) -> random.Random:
    digest = hashlib.sha256(key.encode("utf-8")).hexdigest()
    return random.Random(int(digest[:16], 16))


def _public_team(team: dict[str, Any]) -> dict[str, Any]:
    return {
        "id": team["id"],
        "name": team["name"],
        "shortName": team["shortName"],
        "tla": team["tla"],
        "crest": team["crest"],
    }


def _round_robin_schedule(teams: list[dict[str, Any]]) -> list[list[tuple[int, int]]]:
    """Generate 16 matchdays for 8 teams (double round-robin + 2 extra rounds)."""
    n = len(teams)
    indices = list(range(n))
    first_leg: list[list[tuple[int, int]]] = []
    for round_idx in range(n - 1):
        pairings: list[tuple[int, int]] = []
        for i in range(n // 2):
            t1 = indices[i]
            t2 = indices[n - 1 - i]
            if (round_idx + i) % 2 == 0:
                pairings.append((t1, t2))
            else:
                pairings.append((t2, t1))
        first_leg.append(pairings)
        indices = [indices[0]] + [indices[-1]] + indices[1:-1]

    second_leg = [[(away, home) for home, away in day] for day in first_leg]
    # Add 2 extra matchdays (15 & 16) so 2026 has 12 finished + 4 scheduled
    extra_rounds = [
        [(away, home) for home, away in first_leg[0]],
        [(away, home) for home, away in first_leg[1]],
    ]
    return first_leg + second_leg + extra_rounds


def _simulate_goals(rng: random.Random, attack: float, defense: float, is_home: bool) -> int:
    expected = 1.35 * (attack / defense) * (1.12 if is_home else 0.92)
    goals = 0
    for threshold in (0.58, 0.42, 0.28, 0.16, 0.08):
        if rng.random() < min(0.85, threshold * expected):
            goals += 1
    return goals


def _split_half_time(rng: random.Random, full_goals: int) -> int:
    if full_goals == 0:
        return 0
    return sum(1 for _ in range(full_goals) if rng.random() < 0.46)


def _compute_standings(
    teams: list[dict[str, Any]], matches: list[dict[str, Any]]
) -> list[dict[str, Any]]:
    table: dict[int, dict[str, Any]] = {}
    form_map: dict[int, list[str]] = {}
    for team in teams:
        tid = team["id"]
        table[tid] = {
            "team": _public_team(team),
            "playedGames": 0,
            "won": 0,
            "draw": 0,
            "lost": 0,
            "points": 0,
            "goalsFor": 0,
            "goalsAgainst": 0,
            "goalDifference": 0,
        }
        form_map[tid] = []

    for match in matches:
        if match["status"] != "FINISHED":
            continue
        home_id = match["homeTeam"]["id"]
        away_id = match["awayTeam"]["id"]
        hg = match["score"]["fullTime"]["home"]
        ag = match["score"]["fullTime"]["away"]

        home_row = table[home_id]
        away_row = table[away_id]
        home_row["playedGames"] += 1
        away_row["playedGames"] += 1
        home_row["goalsFor"] += hg
        home_row["goalsAgainst"] += ag
        away_row["goalsFor"] += ag
        away_row["goalsAgainst"] += hg

        if hg > ag:
            home_row["won"] += 1
            home_row["points"] += 3
            away_row["lost"] += 1
            form_map[home_id].append("W")
            form_map[away_id].append("L")
        elif hg < ag:
            away_row["won"] += 1
            away_row["points"] += 3
            home_row["lost"] += 1
            form_map[home_id].append("L")
            form_map[away_id].append("W")
        else:
            home_row["draw"] += 1
            away_row["draw"] += 1
            home_row["points"] += 1
            away_row["points"] += 1
            form_map[home_id].append("D")
            form_map[away_id].append("D")

    rows = list(table.values())
    for row in rows:
        row["goalDifference"] = row["goalsFor"] - row["goalsAgainst"]
        tid = row["team"]["id"]
        row["form"] = ",".join(form_map[tid][-5:])

    rows.sort(
        key=lambda r: (
            -r["points"],
            -r["goalDifference"],
            -r["goalsFor"],
            r["team"]["name"],
        )
    )
    for idx, row in enumerate(rows, start=1):
        row["position"] = idx
    return rows


def get_mock_football_data(league: str = "BL1", season: int = 2026) -> dict[str, Any]:
    """Generate deterministic football data for a given league and season."""
    league_code = league.upper()
    if league_code not in LEAGUE_CLUBS:
        league_code = "BL1"

    clubs = LEAGUE_CLUBS[league_code]
    rng = _seed_rng(f"{league_code}:{season}")
    schedule = _round_robin_schedule(clubs)

    # Slight season-to-season form variation per club
    season_strength = {
        c["id"]: c["_strength"] * rng.uniform(0.88, 1.14) for c in clubs
    }

    season_start = datetime(season, 8, 16, 15, 30, tzinfo=timezone.utc)
    finished_cutoff = 12 if season == 2026 else len(schedule)

    matches: list[dict[str, Any]] = []
    match_id_base = (SUPPORTED_LEAGUES.index(league_code) + 1) * 100000 + season * 100

    for md_idx, pairings in enumerate(schedule, start=1):
        md_date = season_start + timedelta(days=(md_idx - 1) * 7)
        is_finished = md_idx <= finished_cutoff

        for pair_idx, (h_idx, a_idx) in enumerate(pairings):
            home = clubs[h_idx]
            away = clubs[a_idx]
            kickoff = md_date + timedelta(hours=pair_idx * 2)
            match_id = match_id_base + (md_idx - 1) * 10 + pair_idx + 1

            if is_finished:
                hg = _simulate_goals(
                    rng,
                    season_strength[home["id"]],
                    season_strength[away["id"]],
                    is_home=True,
                )
                ag = _simulate_goals(
                    rng,
                    season_strength[away["id"]],
                    season_strength[home["id"]],
                    is_home=False,
                )
                ht_h = _split_half_time(rng, hg)
                ht_a = _split_half_time(rng, ag)
                winner = (
                    "HOME_TEAM"
                    if hg > ag
                    else ("AWAY_TEAM" if ag > hg else "DRAW")
                )
                score = {
                    "winner": winner,
                    "fullTime": {"home": hg, "away": ag},
                    "halfTime": {"home": ht_h, "away": ht_a},
                }
                status = "FINISHED"
            else:
                score = {
                    "winner": None,
                    "fullTime": {"home": None, "away": None},
                    "halfTime": {"home": None, "away": None},
                }
                status = "SCHEDULED"

            matches.append(
                {
                    "id": match_id,
                    "utcDate": kickoff.isoformat().replace("+00:00", "Z"),
                    "status": status,
                    "matchday": md_idx,
                    "homeTeam": _public_team(home),
                    "awayTeam": _public_team(away),
                    "score": score,
                }
            )

    standings = _compute_standings(clubs, matches)

    team_by_id = {c["id"]: _public_team(c) for c in clubs}
    scorers: list[dict[str, Any]] = []
    for idx, (pid, pname, nat, tid) in enumerate(LEAGUE_SCORERS[league_code]):
        base_goals = max(3, 15 - idx * 2 + rng.randint(-1, 3))
        assists = max(1, 7 - idx + rng.randint(0, 3))
        scorers.append(
            {
                "player": {
                    "id": pid,
                    "name": pname,
                    "nationality": nat,
                },
                "team": team_by_id[tid],
                "goals": base_goals,
                "assists": assists,
            }
        )
    scorers.sort(key=lambda s: (-s["goals"], -s["assists"], s["player"]["name"]))

    return {
        "source": "fallback_cache",
        "league": league_code,
        "season": season,
        "seasonLabel": f"{season} / {season + 1}",
        "teams": [_public_team(c) for c in clubs],
        "standings": standings,
        "matches": matches,
        "scorers": scorers,
    }


def get_mock_highlights(team_name: str, season: int = 2026) -> list[dict[str, Any]]:
    """Return deterministic fallback highlight videos when YouTube API is unavailable."""
    rng = _seed_rng(f"yt:{team_name}:{season}")
    season_label = f"{season}/{str(season + 1)[-2:]}"
    templates = [
        ("Extended Matchday Highlights", "Official League Channel"),
        ("All Goals & Key Moments", "Club TV Official"),
        ("Top 5 Saves & Counter-Attacks", "PitchPulse Tactical"),
        ("Post-Match Tactical Breakdown", "European Football Weekly"),
    ]
    videos: list[dict[str, Any]] = []
    for idx, (title_suffix, channel) in enumerate(templates):
        vid_hash = hashlib.md5(f"{team_name}-{season}-{idx}".encode("utf-8")).hexdigest()[:11]
        published = datetime(season, 9 + idx, 10 + rng.randint(0, 12), 18, 0, tzinfo=timezone.utc)
        videos.append(
            {
                "id": vid_hash,
                "title": f"{team_name} {season_label} — {title_suffix}",
                "thumbnail": f"https://i.ytimg.com/vi/{vid_hash}/hqdefault.jpg",
                "channelTitle": channel,
                "publishedAt": published.isoformat().replace("+00:00", "Z"),
            }
        )
    return videos
