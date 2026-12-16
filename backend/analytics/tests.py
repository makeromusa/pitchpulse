"""Unit tests for PitchPulse Django backend endpoints and analytics engine."""
from __future__ import annotations

from django.test import TestCase
from rest_framework.test import APIClient

from analytics.services.mock_data import SUPPORTED_LEAGUES, get_mock_football_data
from analytics.services.wrapped_engine import compute_team_wrapped


class HealthEndpointTests(TestCase):
    def setUp(self) -> None:
        self.client = APIClient()

    def test_health_endpoint_returns_ok(self) -> None:
        res = self.client.get("/api/health/")
        self.assertEqual(res.status_code, 200)
        data = res.json()
        self.assertEqual(data["status"], "ok")
        self.assertEqual(data["service"], "pitchpulse-api")
        self.assertIn("integrations", data)


class FootballEndpointTests(TestCase):
    def setUp(self) -> None:
        self.client = APIClient()

    def test_football_endpoint_2026_has_12_finished_and_4_scheduled_per_team(self) -> None:
        res = self.client.get("/api/football/", {"league": "BL1", "season": "2026"})
        self.assertEqual(res.status_code, 200)
        data = res.json()

        self.assertEqual(data["league"], "BL1")
        self.assertEqual(data["season"], 2026)
        self.assertEqual(data["seasonLabel"], "2026 / 2027")
        self.assertIn(data["source"], {"live_api", "supabase_cache", "fallback_cache"})
        self.assertGreaterEqual(len(data["teams"]), 8)
        self.assertEqual(len(data["standings"]), len(data["teams"]))
        self.assertTrue(data["scorers"])

        bayern_id = data["teams"][0]["id"]
        bayern_matches = [
            m
            for m in data["matches"]
            if m["homeTeam"]["id"] == bayern_id or m["awayTeam"]["id"] == bayern_id
        ]
        finished = [m for m in bayern_matches if m["status"] == "FINISHED"]
        scheduled = [m for m in bayern_matches if m["status"] == "SCHEDULED"]
        self.assertEqual(len(finished), 12)
        self.assertEqual(len(scheduled), 4)

    def test_football_endpoint_2015_all_matches_finished(self) -> None:
        res = self.client.get("/api/football/", {"league": "PL", "season": "2015"})
        self.assertEqual(res.status_code, 200)
        data = res.json()
        self.assertEqual(data["league"], "PL")
        self.assertEqual(data["season"], 2015)
        self.assertEqual(data["seasonLabel"], "2015 / 2016")
        statuses = {m["status"] for m in data["matches"]}
        self.assertEqual(statuses, {"FINISHED"})

    def test_all_supported_leagues_return_valid_crests_and_data(self) -> None:
        for league in SUPPORTED_LEAGUES:
            res = self.client.get("/api/football/", {"league": league, "season": "2025"})
            self.assertEqual(res.status_code, 200)
            data = res.json()
            self.assertEqual(data["league"], league)
            for team in data["teams"]:
                self.assertTrue(team["crest"].startswith("https://crests.football-data.org/"))

    def test_football_endpoint_rejects_invalid_params(self) -> None:
        res_bad_league = self.client.get("/api/football/", {"league": "XYZ", "season": "2026"})
        self.assertEqual(res_bad_league.status_code, 400)

        res_bad_season = self.client.get("/api/football/", {"league": "BL1", "season": "1999"})
        self.assertEqual(res_bad_season.status_code, 400)

        res_non_int = self.client.get("/api/football/", {"league": "BL1", "season": "abc"})
        self.assertEqual(res_non_int.status_code, 400)


class WrappedEndpointAndEngineTests(TestCase):
    def setUp(self) -> None:
        self.client = APIClient()

    def test_wrapped_endpoint_returns_complete_analytics(self) -> None:
        res = self.client.get(
            "/api/wrapped/",
            {"league": "BL1", "season": "2026", "team": "FC Bayern München"},
        )
        self.assertEqual(res.status_code, 200)
        data = res.json()

        self.assertEqual(data["team"]["name"], "FC Bayern München")
        self.assertEqual(data["playedGames"], 12)
        self.assertEqual(data["scheduledMatches"], 4)
        self.assertEqual(data["won"] + data["draw"] + data["lost"], data["playedGames"])
        self.assertEqual(len(data["timeline"]), 12)
        self.assertIn("longestWinStreak", data["streaks"])
        self.assertIn("longestUnbeatenStreak", data["streaks"])
        self.assertIn("longestScoringStreak", data["streaks"])
        self.assertIn("firstHalfGoalsFor", data["halfTimeSplits"])
        self.assertIn("name", data["archetype"])

    def test_scheduled_matches_never_counted_as_losses(self) -> None:
        team_a = {"id": 1, "name": "Alpha FC", "shortName": "Alpha", "tla": "ALP", "crest": ""}
        team_b = {"id": 2, "name": "Beta FC", "shortName": "Beta", "tla": "BET", "crest": ""}
        synthetic_data = {
            "league": "BL1",
            "season": 2026,
            "seasonLabel": "2026 / 2027",
            "teams": [team_a, team_b],
            "standings": [
                {
                    "position": 1,
                    "team": team_a,
                    "playedGames": 2,
                    "won": 1,
                    "draw": 1,
                    "lost": 0,
                    "points": 4,
                    "goalsFor": 4,
                    "goalsAgainst": 2,
                    "goalDifference": 2,
                    "form": "W,D",
                },
                {
                    "position": 2,
                    "team": team_b,
                    "playedGames": 2,
                    "won": 0,
                    "draw": 1,
                    "lost": 1,
                    "points": 1,
                    "goalsFor": 2,
                    "goalsAgainst": 4,
                    "goalDifference": -2,
                    "form": "L,D",
                },
            ],
            "matches": [
                # Match 1: Alpha trailing 0-1 at HT, wins 3-1 at FT (comeback win!)
                {
                    "id": 1,
                    "utcDate": "2026-08-16T15:30:00Z",
                    "status": "FINISHED",
                    "matchday": 1,
                    "homeTeam": team_a,
                    "awayTeam": team_b,
                    "score": {
                        "winner": "HOME_TEAM",
                        "fullTime": {"home": 3, "away": 1},
                        "halfTime": {"home": 0, "away": 1},
                    },
                },
                # Match 2: Alpha leading 1-0 at HT, draws 1-1 at FT (2 pts dropped from HT lead)
                {
                    "id": 2,
                    "utcDate": "2026-08-23T15:30:00Z",
                    "status": "FINISHED",
                    "matchday": 2,
                    "homeTeam": team_b,
                    "awayTeam": team_a,
                    "score": {
                        "winner": "DRAW",
                        "fullTime": {"home": 1, "away": 1},
                        "halfTime": {"home": 0, "away": 1},
                    },
                },
                # Matches 3-6: SCHEDULED with None scores — must NEVER count as losses!
                *[
                    {
                        "id": idx,
                        "utcDate": f"2026-09-0{idx}T15:30:00Z",
                        "status": "SCHEDULED",
                        "matchday": idx,
                        "homeTeam": team_a,
                        "awayTeam": team_b,
                        "score": {
                            "winner": None,
                            "fullTime": {"home": None, "away": None},
                            "halfTime": {"home": None, "away": None},
                        },
                    }
                    for idx in range(3, 7)
                ],
            ],
            "scorers": [],
        }

        wrapped = compute_team_wrapped(synthetic_data, team_query="Alpha FC")
        self.assertEqual(wrapped.playedGames, 2)
        self.assertEqual(wrapped.won, 1)
        self.assertEqual(wrapped.draw, 1)
        self.assertEqual(wrapped.lost, 0)
        self.assertEqual(wrapped.points, 4)
        self.assertEqual(wrapped.scheduledMatches, 4)
        self.assertEqual(wrapped.comebackWins, 1)
        self.assertEqual(wrapped.pointsDroppedFromHtLeads, 2)
        self.assertEqual(wrapped.ppg, 2.0)
        self.assertEqual(wrapped.homePpg, 3.0)
        self.assertEqual(wrapped.awayPpg, 1.0)
        self.assertEqual(wrapped.projectedPoints, 12)
        self.assertEqual(wrapped.streaks["longestWinStreak"], 1)
        self.assertEqual(wrapped.streaks["longestUnbeatenStreak"], 2)
        self.assertEqual(wrapped.streaks["longestScoringStreak"], 2)
        self.assertEqual(wrapped.recentForm, ["W", "D"])
        self.assertIsNone(wrapped.toughestDefeat)
        self.assertIsNotNone(wrapped.biggestWin)

    def test_wrapped_consistency_with_mock_standings(self) -> None:
        mock = get_mock_football_data("SA", 2015)
        first_row = mock["standings"][0]
        wrapped = compute_team_wrapped(mock, team_query=first_row["team"]["name"])
        self.assertEqual(wrapped.playedGames, first_row["playedGames"])
        self.assertEqual(wrapped.points, first_row["points"])
        self.assertEqual(wrapped.goalsFor, first_row["goalsFor"])
        self.assertEqual(wrapped.goalsAgainst, first_row["goalsAgainst"])


class HighlightsEndpointTests(TestCase):
    def setUp(self) -> None:
        self.client = APIClient()

    def test_highlights_endpoint_returns_videos(self) -> None:
        res = self.client.get(
            "/api/highlights/",
            {"team": "FC Bayern München", "season": "2026"},
        )
        self.assertEqual(res.status_code, 200)
        data = res.json()
        self.assertIn(data["source"], {"live_api", "supabase_cache", "fallback_cache"})
        self.assertTrue(len(data["videos"]) > 0)
        first = data["videos"][0]
        for key in ("id", "title", "thumbnail", "channelTitle", "publishedAt"):
            self.assertIn(key, first)

    def test_highlights_endpoint_requires_team(self) -> None:
        res = self.client.get("/api/highlights/", {"season": "2026"})
        self.assertEqual(res.status_code, 400)
