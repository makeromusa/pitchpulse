# PitchPulse API Contract (Django Backend <-> React + Bootstrap Frontend)

## 1. `GET /api/health/`
Returns `{ "status": "ok", "service": "pitchpulse-api" }`.

## 2. `GET /api/football/?league=BL1&season=2026`
- `league`: `BL1` | `PL` | `PD` | `SA` | `FL1` (default `BL1`)
- `season`: integer `2015`..`2026` (default `2026`, representing `2026/2027`)
- Response:
```json
{
  "source": "live_api | supabase_cache | fallback_cache",
  "league": "BL1",
  "season": 2026,
  "seasonLabel": "2026 / 2027",
  "teams": [ { "id": 5, "name": "FC Bayern München", "shortName": "Bayern", "tla": "FCB", "crest": "..." } ],
  "standings": [ { "position": 1, "team": {...}, "playedGames": 12, "won": 9, "draw": 2, "lost": 1, "points": 29, "goalsFor": 30, "goalsAgainst": 10, "goalDifference": 20, "form": "W,W,D,W,W" } ],
  "matches": [ { "id": 1001, "utcDate": "...", "status": "FINISHED|SCHEDULED", "matchday": 1, "homeTeam": {...}, "awayTeam": {...}, "score": { "winner": "...", "fullTime": { "home": 2, "away": 1 }, "halfTime": { "home": 1, "away": 0 } } } ],
  "scorers": [ { "player": { "id": 101, "name": "Harry Kane", "nationality": "England" }, "team": {...}, "goals": 14, "assists": 4 } ]
}
```

## 3. `GET /api/wrapped/?league=BL1&season=2026&team=FC%20Bayern%20M%C3%BCnchen`
Computes full club analytics & Wrapped statistics server-side in Python (streaks, half-time splits, comeback wins, PPG, projected finish, attack/defense league ranks, biggest win, toughest defeat, timeline, archetype).

## 4. `GET /api/highlights/?team=FC%20Bayern%20M%C3%BCnchen&season=2026`
Returns `{ "source": "...", "videos": [ { "id": "...", "title": "...", "thumbnail": "...", "channelTitle": "...", "publishedAt": "..." } ] }`.
