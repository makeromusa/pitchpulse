import { Match, StandingRow, Scorer, Team } from "@/types/football";

export const MOCK_BUNDESLIGA_TEAMS: Team[] = [
  { id: 5, name: "FC Bayern München", shortName: "Bayern", tla: "FCB", crest: "https://crests.football-data.org/5.png" },
  { id: 4, name: "Borussia Dortmund", shortName: "Dortmund", tla: "BVB", crest: "https://crests.football-data.org/4.png" },
  { id: 3, name: "Bayer 04 Leverkusen", shortName: "Leverkusen", tla: "B04", crest: "https://crests.football-data.org/3.png" },
  { id: 721, name: "RB Leipzig", shortName: "RB Leipzig", tla: "RBL", crest: "https://crests.football-data.org/721.png" },
  { id: 19, name: "Eintracht Frankfurt", shortName: "Frankfurt", tla: "SGE", crest: "https://crests.football-data.org/19.png" },
  { id: 18, name: "Borussia Mönchengladbach", shortName: "Gladbach", tla: "BMG", crest: "https://crests.football-data.org/18.png" },
  { id: 11, name: "VfL Wolfsburg", shortName: "Wolfsburg", tla: "WOB", crest: "https://crests.football-data.org/11.png" },
  { id: 15, name: "1. FSV Mainz 05", shortName: "Mainz", tla: "M05", crest: "https://crests.football-data.org/15.png" },
  { id: 16, name: "FC Augsburg", shortName: "Augsburg", tla: "FCA", crest: "https://crests.football-data.org/16.png" },
  { id: 17, name: "SC Freiburg", shortName: "Freiburg", tla: "SCF", crest: "https://crests.football-data.org/17.png" },
  { id: 10, name: "VfB Stuttgart", shortName: "Stuttgart", tla: "VFB", crest: "https://crests.football-data.org/10.png" },
  { id: 28, name: "1. FC Union Berlin", shortName: "Union Berlin", tla: "FCU", crest: "https://crests.football-data.org/28.png" },
  { id: 2, name: "TSG 1899 Hoffenheim", shortName: "Hoffenheim", tla: "TSG", crest: "https://crests.football-data.org/2.png" },
  { id: 12, name: "SV Werder Bremen", shortName: "Bremen", tla: "SVW", crest: "https://crests.football-data.org/12.png" },
  { id: 1, name: "1. FC Köln", shortName: "Köln", tla: "KOE", crest: "https://crests.football-data.org/1.png" },
  { id: 38, name: "FC St. Pauli", shortName: "St. Pauli", tla: "STP", crest: "https://crests.football-data.org/38.png" },
  { id: 36, name: "VfL Bochum 1848", shortName: "Bochum", tla: "BOC", crest: "https://crests.football-data.org/36.png" },
  { id: 44, name: "1. FC Heidenheim 1846", shortName: "Heidenheim", tla: "HDH", crest: "https://crests.football-data.org/44.png" },
];

export const MOCK_STANDINGS: StandingRow[] = [
  { position: 1, team: MOCK_BUNDESLIGA_TEAMS[0], playedGames: 26, won: 19, draw: 5, lost: 2, points: 62, goalsFor: 70, goalsAgainst: 22, goalDifference: 48, form: "W,W,W,D,W" },
  { position: 2, team: MOCK_BUNDESLIGA_TEAMS[2], playedGames: 26, won: 17, draw: 7, lost: 2, points: 58, goalsFor: 59, goalsAgainst: 28, goalDifference: 31, form: "W,D,W,W,W" },
  { position: 3, team: MOCK_BUNDESLIGA_TEAMS[3], playedGames: 26, won: 15, draw: 5, lost: 6, points: 50, goalsFor: 48, goalsAgainst: 29, goalDifference: 19, form: "L,W,W,D,W" },
  { position: 4, team: MOCK_BUNDESLIGA_TEAMS[4], playedGames: 26, won: 14, draw: 6, lost: 6, points: 48, goalsFor: 54, goalsAgainst: 36, goalDifference: 18, form: "W,L,W,D,W" },
  { position: 5, team: MOCK_BUNDESLIGA_TEAMS[1], playedGames: 26, won: 13, draw: 6, lost: 7, points: 45, goalsFor: 47, goalsAgainst: 34, goalDifference: 13, form: "W,W,L,W,D" },
  { position: 6, team: MOCK_BUNDESLIGA_TEAMS[10], playedGames: 26, won: 12, draw: 5, lost: 9, points: 41, goalsFor: 46, goalsAgainst: 39, goalDifference: 7, form: "L,W,D,W,L" },
  { position: 7, team: MOCK_BUNDESLIGA_TEAMS[9], playedGames: 26, won: 11, draw: 6, lost: 9, points: 39, goalsFor: 38, goalsAgainst: 38, goalDifference: 0, form: "D,W,L,D,W" },
  { position: 8, team: MOCK_BUNDESLIGA_TEAMS[11], playedGames: 26, won: 9, draw: 6, lost: 11, points: 33, goalsFor: 29, goalsAgainst: 35, goalDifference: -6, form: "W,L,D,L,W" },
  { position: 9, team: MOCK_BUNDESLIGA_TEAMS[7], playedGames: 26, won: 9, draw: 5, lost: 12, points: 32, goalsFor: 35, goalsAgainst: 41, goalDifference: -6, form: "L,L,W,W,D" },
  { position: 10, team: MOCK_BUNDESLIGA_TEAMS[13], playedGames: 26, won: 8, draw: 7, lost: 11, points: 31, goalsFor: 36, goalsAgainst: 44, goalDifference: -8, form: "D,D,L,W,L" },
];

export const MOCK_SCORERS: Scorer[] = [
  { player: { id: 101, name: "Harry Kane", nationality: "England" }, team: { id: 5, name: "FC Bayern München", crest: "https://crests.football-data.org/5.png" }, goals: 24, assists: 7 },
  { player: { id: 102, name: "Omar Marmoush", nationality: "Egypt" }, team: { id: 19, name: "Eintracht Frankfurt", crest: "https://crests.football-data.org/19.png" }, goals: 17, assists: 9 },
  { player: { id: 103, name: "Florian Wirtz", nationality: "Germany" }, team: { id: 3, name: "Bayer 04 Leverkusen", crest: "https://crests.football-data.org/3.png" }, goals: 14, assists: 11 },
  { player: { id: 104, name: "Serhou Guirassy", nationality: "Guinea" }, team: { id: 4, name: "Borussia Dortmund", crest: "https://crests.football-data.org/4.png" }, goals: 13, assists: 3 },
  { player: { id: 105, name: "Loïs Openda", nationality: "Belgium" }, team: { id: 721, name: "RB Leipzig", crest: "https://crests.football-data.org/721.png" }, goals: 12, assists: 4 },
];

export function generateMockMatchesForTeam(team: Team): Match[] {
  const opponents = MOCK_BUNDESLIGA_TEAMS.filter((t) => t.id !== team.id);
  const matches: Match[] = [];

  for (let i = 0; i < 24; i++) {
    const opp = opponents[i % opponents.length];
    const isHome = i % 2 === 0;
    const homeTeam = isHome ? team : opp;
    const awayTeam = isHome ? opp : team;

    // create realistic outcomes
    let homeGoals = (i * 3 + team.id) % 4;
    let awayGoals = (i * 2 + opp.id) % 3;
    if (team.name.includes("Bayern")) homeGoals += 1;

    const winner = homeGoals > awayGoals ? "HOME_TEAM" : homeGoals < awayGoals ? "AWAY_TEAM" : "DRAW";

    matches.push({
      id: 2000 + i,
      utcDate: new Date(2024, 8 + Math.floor(i / 4), (i * 7) % 28 + 1).toISOString(),
      status: "FINISHED",
      matchday: i + 1,
      homeTeam: { id: homeTeam.id, name: homeTeam.name, crest: homeTeam.crest },
      awayTeam: { id: awayTeam.id, name: awayTeam.name, crest: awayTeam.crest },
      score: {
        winner,
        duration: "REGULAR",
        fullTime: { home: homeGoals, away: awayGoals },
      },
    });
  }

  // Add 4 scheduled upcoming matches to verify the fix works!
  for (let i = 24; i < 28; i++) {
    const opp = opponents[i % opponents.length];
    const isHome = i % 2 === 0;
    matches.push({
      id: 2000 + i,
      utcDate: new Date(2025, 4, (i * 7) % 28 + 1).toISOString(),
      status: "SCHEDULED",
      matchday: i + 1,
      homeTeam: { id: isHome ? team.id : opp.id, name: isHome ? team.name : opp.name, crest: isHome ? team.crest : opp.crest },
      awayTeam: { id: isHome ? opp.id : team.id, name: isHome ? opp.name : team.name, crest: isHome ? opp.crest : team.crest },
      score: {
        winner: null,
        duration: "REGULAR",
        fullTime: { home: null, away: null },
      },
    });
  }

  return matches;
}
