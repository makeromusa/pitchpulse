import { Match, StandingRow, Scorer, Team } from "@/types/football";

interface LeagueSeed {
  teams: Team[];
  scorers: Scorer[];
}

export const LEAGUE_SEEDS: Record<string, LeagueSeed> = {
  BL1: {
    teams: [
      { id: 5, name: "FC Bayern München", shortName: "Bayern", tla: "FCB", crest: "https://crests.football-data.org/5.png" },
      { id: 3, name: "Bayer 04 Leverkusen", shortName: "Leverkusen", tla: "B04", crest: "https://crests.football-data.org/3.png" },
      { id: 19, name: "Eintracht Frankfurt", shortName: "Frankfurt", tla: "SGE", crest: "https://crests.football-data.org/19.png" },
      { id: 721, name: "RB Leipzig", shortName: "RB Leipzig", tla: "RBL", crest: "https://crests.football-data.org/721.png" },
      { id: 4, name: "Borussia Dortmund", shortName: "Dortmund", tla: "BVB", crest: "https://crests.football-data.org/4.png" },
      { id: 10, name: "VfB Stuttgart", shortName: "Stuttgart", tla: "VFB", crest: "https://crests.football-data.org/10.png" },
      { id: 17, name: "SC Freiburg", shortName: "Freiburg", tla: "SCF", crest: "https://crests.football-data.org/17.png" },
      { id: 15, name: "1. FSV Mainz 05", shortName: "Mainz", tla: "M05", crest: "https://crests.football-data.org/15.png" },
      { id: 18, name: "Borussia Mönchengladbach", shortName: "Gladbach", tla: "BMG", crest: "https://crests.football-data.org/18.png" },
      { id: 12, name: "SV Werder Bremen", shortName: "Bremen", tla: "SVW", crest: "https://crests.football-data.org/12.png" },
      { id: 11, name: "VfL Wolfsburg", shortName: "Wolfsburg", tla: "WOB", crest: "https://crests.football-data.org/11.png" },
      { id: 16, name: "FC Augsburg", shortName: "Augsburg", tla: "FCA", crest: "https://crests.football-data.org/16.png" },
      { id: 28, name: "1. FC Union Berlin", shortName: "Union Berlin", tla: "FCU", crest: "https://crests.football-data.org/28.png" },
      { id: 2, name: "TSG 1899 Hoffenheim", shortName: "Hoffenheim", tla: "TSG", crest: "https://crests.football-data.org/2.png" },
    ],
    scorers: [
      { player: { id: 101, name: "Harry Kane", nationality: "England" }, team: { id: 5, name: "FC Bayern München", crest: "https://crests.football-data.org/5.png" }, goals: 24, assists: 7 },
      { player: { id: 102, name: "Omar Marmoush", nationality: "Egypt" }, team: { id: 19, name: "Eintracht Frankfurt", crest: "https://crests.football-data.org/19.png" }, goals: 17, assists: 9 },
      { player: { id: 103, name: "Florian Wirtz", nationality: "Germany" }, team: { id: 3, name: "Bayer 04 Leverkusen", crest: "https://crests.football-data.org/3.png" }, goals: 14, assists: 11 },
      { player: { id: 104, name: "Serhou Guirassy", nationality: "Guinea" }, team: { id: 4, name: "Borussia Dortmund", crest: "https://crests.football-data.org/4.png" }, goals: 15, assists: 3 },
      { player: { id: 105, name: "Loïs Openda", nationality: "Belgium" }, team: { id: 721, name: "RB Leipzig", crest: "https://crests.football-data.org/721.png" }, goals: 12, assists: 5 },
      { player: { id: 106, name: "Jonathan Burkardt", nationality: "Germany" }, team: { id: 15, name: "1. FSV Mainz 05", crest: "https://crests.football-data.org/15.png" }, goals: 13, assists: 2 },
    ],
  },
  PL: {
    teams: [
      { id: 64, name: "Liverpool FC", shortName: "Liverpool", tla: "LIV", crest: "https://crests.football-data.org/64.png" },
      { id: 57, name: "Arsenal FC", shortName: "Arsenal", tla: "ARS", crest: "https://crests.football-data.org/57.png" },
      { id: 65, name: "Manchester City FC", shortName: "Man City", tla: "MCI", crest: "https://crests.football-data.org/65.png" },
      { id: 61, name: "Chelsea FC", shortName: "Chelsea", tla: "CHE", crest: "https://crests.football-data.org/61.png" },
      { id: 67, name: "Newcastle United FC", shortName: "Newcastle", tla: "NEW", crest: "https://crests.football-data.org/67.png" },
      { id: 58, name: "Aston Villa FC", shortName: "Aston Villa", tla: "AVL", crest: "https://crests.football-data.org/58.png" },
      { id: 73, name: "Tottenham Hotspur FC", shortName: "Tottenham", tla: "TOT", crest: "https://crests.football-data.org/73.png" },
      { id: 66, name: "Manchester United FC", shortName: "Man United", tla: "MUN", crest: "https://crests.football-data.org/66.png" },
      { id: 397, name: "Brighton & Hove Albion FC", shortName: "Brighton", tla: "BHA", crest: "https://crests.football-data.org/397.png" },
      { id: 62, name: "Everton FC", shortName: "Everton", tla: "EVE", crest: "https://crests.football-data.org/62.png" },
    ],
    scorers: [
      { player: { id: 201, name: "Mohamed Salah", nationality: "Egypt" }, team: { id: 64, name: "Liverpool FC", crest: "https://crests.football-data.org/64.png" }, goals: 25, assists: 15 },
      { player: { id: 202, name: "Erling Haaland", nationality: "Norway" }, team: { id: 65, name: "Manchester City FC", crest: "https://crests.football-data.org/65.png" }, goals: 21, assists: 3 },
      { player: { id: 203, name: "Alexander Isak", nationality: "Sweden" }, team: { id: 67, name: "Newcastle United FC", crest: "https://crests.football-data.org/67.png" }, goals: 19, assists: 5 },
      { player: { id: 204, name: "Cole Palmer", nationality: "England" }, team: { id: 61, name: "Chelsea FC", crest: "https://crests.football-data.org/61.png" }, goals: 16, assists: 8 },
      { player: { id: 205, name: "Bukayo Saka", nationality: "England" }, team: { id: 57, name: "Arsenal FC", crest: "https://crests.football-data.org/57.png" }, goals: 14, assists: 11 },
    ],
  },
  PD: {
    teams: [
      { id: 81, name: "FC Barcelona", shortName: "Barcelona", tla: "FCB", crest: "https://crests.football-data.org/81.png" },
      { id: 86, name: "Real Madrid CF", shortName: "Real Madrid", tla: "RMA", crest: "https://crests.football-data.org/86.png" },
      { id: 78, name: "Club Atlético de Madrid", shortName: "Atlético", tla: "ATM", crest: "https://crests.football-data.org/78.png" },
      { id: 77, name: "Athletic Club", shortName: "Athletic", tla: "ATH", crest: "https://crests.football-data.org/77.png" },
      { id: 94, name: "Villarreal CF", shortName: "Villarreal", tla: "VIL", crest: "https://crests.football-data.org/94.png" },
      { id: 90, name: "Real Betis Balompié", shortName: "Real Betis", tla: "BET", crest: "https://crests.football-data.org/90.png" },
      { id: 92, name: "Real Sociedad de Fútbol", shortName: "Real Sociedad", tla: "RSO", crest: "https://crests.football-data.org/92.png" },
      { id: 559, name: "Sevilla FC", shortName: "Sevilla", tla: "SEV", crest: "https://crests.football-data.org/559.png" },
    ],
    scorers: [
      { player: { id: 301, name: "Robert Lewandowski", nationality: "Poland" }, team: { id: 81, name: "FC Barcelona", crest: "https://crests.football-data.org/81.png" }, goals: 22, assists: 4 },
      { player: { id: 302, name: "Kylian Mbappé", nationality: "France" }, team: { id: 86, name: "Real Madrid CF", crest: "https://crests.football-data.org/86.png" }, goals: 20, assists: 5 },
      { player: { id: 303, name: "Raphinha", nationality: "Brazil" }, team: { id: 81, name: "FC Barcelona", crest: "https://crests.football-data.org/81.png" }, goals: 15, assists: 10 },
      { player: { id: 304, name: "Julián Álvarez", nationality: "Argentina" }, team: { id: 78, name: "Club Atlético de Madrid", crest: "https://crests.football-data.org/78.png" }, goals: 14, assists: 6 },
    ],
  },
  SA: {
    teams: [
      { id: 108, name: "FC Internazionale Milano", shortName: "Inter", tla: "INT", crest: "https://crests.football-data.org/108.png" },
      { id: 113, name: "SSC Napoli", shortName: "Napoli", tla: "NAP", crest: "https://crests.football-data.org/113.png" },
      { id: 102, name: "Atalanta BC", shortName: "Atalanta", tla: "ATA", crest: "https://crests.football-data.org/102.png" },
      { id: 109, name: "Juventus FC", shortName: "Juventus", tla: "JUV", crest: "https://crests.football-data.org/109.png" },
      { id: 98, name: "AC Milan", shortName: "Milan", tla: "MIL", crest: "https://crests.football-data.org/98.png" },
      { id: 100, name: "AS Roma", shortName: "Roma", tla: "ROM", crest: "https://crests.football-data.org/100.png" },
      { id: 110, name: "SS Lazio", shortName: "Lazio", tla: "LAZ", crest: "https://crests.football-data.org/110.png" },
      { id: 99, name: "ACF Fiorentina", shortName: "Fiorentina", tla: "FIO", crest: "https://crests.football-data.org/99.png" },
    ],
    scorers: [
      { player: { id: 401, name: "Mateo Retegui", nationality: "Italy" }, team: { id: 102, name: "Atalanta BC", crest: "https://crests.football-data.org/102.png" }, goals: 21, assists: 4 },
      { player: { id: 402, name: "Marcus Thuram", nationality: "France" }, team: { id: 108, name: "FC Internazionale Milano", crest: "https://crests.football-data.org/108.png" }, goals: 16, assists: 6 },
      { player: { id: 403, name: "Moise Kean", nationality: "Italy" }, team: { id: 99, name: "ACF Fiorentina", crest: "https://crests.football-data.org/99.png" }, goals: 15, assists: 2 },
      { player: { id: 404, name: "Romelu Lukaku", nationality: "Belgium" }, team: { id: 113, name: "SSC Napoli", crest: "https://crests.football-data.org/113.png" }, goals: 13, assists: 8 },
    ],
  },
  FL1: {
    teams: [
      { id: 524, name: "Paris Saint-Germain FC", shortName: "PSG", tla: "PSG", crest: "https://crests.football-data.org/524.png" },
      { id: 516, name: "Olympique de Marseille", shortName: "Marseille", tla: "OM", crest: "https://crests.football-data.org/516.png" },
      { id: 548, name: "AS Monaco FC", shortName: "Monaco", tla: "ASM", crest: "https://crests.football-data.org/548.png" },
      { id: 521, name: "LOSC Lille", shortName: "Lille", tla: "LIL", crest: "https://crests.football-data.org/521.png" },
      { id: 523, name: "Olympique Lyonnais", shortName: "Lyon", tla: "OL", crest: "https://crests.football-data.org/523.png" },
      { id: 522, name: "OGC Nice", shortName: "Nice", tla: "NIC", crest: "https://crests.football-data.org/522.png" },
      { id: 546, name: "RC Lens", shortName: "Lens", tla: "RCL", crest: "https://crests.football-data.org/546.png" },
      { id: 529, name: "Stade Rennais FC 1901", shortName: "Rennes", tla: "SRFC", crest: "https://crests.football-data.org/529.png" },
    ],
    scorers: [
      { player: { id: 501, name: "Ousmane Dembélé", nationality: "France" }, team: { id: 524, name: "Paris Saint-Germain FC", crest: "https://crests.football-data.org/524.png" }, goals: 20, assists: 6 },
      { player: { id: 502, name: "Mason Greenwood", nationality: "England" }, team: { id: 516, name: "Olympique de Marseille", crest: "https://crests.football-data.org/516.png" }, goals: 16, assists: 4 },
      { player: { id: 503, name: "Jonathan David", nationality: "Canada" }, team: { id: 521, name: "LOSC Lille", crest: "https://crests.football-data.org/521.png" }, goals: 15, assists: 5 },
      { player: { id: 504, name: "Bradley Barcola", nationality: "France" }, team: { id: 524, name: "Paris Saint-Germain FC", crest: "https://crests.football-data.org/524.png" }, goals: 13, assists: 8 },
    ],
  },
};

function seededNumber(seed: number): number {
  const x = Math.sin(seed * 9301 + 49297) * 233280;
  return x - Math.floor(x);
}

export function getLeagueFallbackData(leagueCode: string, seasonYear = 2026): {
  teams: Team[];
  matches: Match[];
  standings: StandingRow[];
  scorers: Scorer[];
} {
  const seed = LEAGUE_SEEDS[leagueCode] || LEAGUE_SEEDS.BL1;
  const teams = seed.teams;
  const n = teams.length;

  // Build consistent double round-robin matches so standings & team stats match 100%
  const matches: Match[] = [];
  let matchId = seasonYear * 1000 + 100;
  const totalRounds = (n - 1) * 2;
  const isOngoingSeason = seasonYear >= 2026;
  const playedMatchdays = isOngoingSeason ? Math.min(12, totalRounds) : totalRounds;
  const scheduledExtra = isOngoingSeason ? 4 : 0;

  // Track standings dynamically from generated matches
  const tableMap = new Map<
    number,
    {
      team: Team;
      played: number;
      won: number;
      draw: number;
      lost: number;
      gf: number;
      ga: number;
      points: number;
      results: ("W" | "D" | "L")[];
    }
  >();

  for (const t of teams) {
    tableMap.set(t.id, {
      team: t,
      played: 0,
      won: 0,
      draw: 0,
      lost: 0,
      gf: 0,
      ga: 0,
      points: 0,
      results: [],
    });
  }

  // Circle method round-robin pairing
  const teamIndices = teams.map((_, idx) => idx);
  const half = Math.floor(n / 2);

  for (let round = 0; round < playedMatchdays + scheduledExtra; round++) {
    const isFinished = round < playedMatchdays;
    const isSecondLeg = round >= n - 1;
    const effectiveRound = round % (n - 1);

    const rotated = [teamIndices[0]];
    for (let i = 1; i < n; i++) {
      rotated.push(teamIndices[1 + ((i - 1 + effectiveRound) % (n - 1))]);
    }

    const matchDate = new Date(seasonYear, 7, 18 + round * 7).toISOString();

    for (let i = 0; i < half; i++) {
      const idxA = rotated[i];
      const idxB = rotated[n - 1 - i];
      const home = isSecondLeg ? teams[idxB] : teams[idxA];
      const away = isSecondLeg ? teams[idxA] : teams[idxB];

      // Bias slightly toward higher-ranked teams (lower index) and home advantage
      const homeRankFactor = (n - teams.indexOf(home)) / n;
      const awayRankFactor = (n - teams.indexOf(away)) / n;

      matchId += 1;

      if (isFinished) {
        const r1 = seededNumber(matchId + home.id + seasonYear * 17);
        const r2 = seededNumber(matchId * 3 + away.id + seasonYear * 31);
        const rHt1 = seededNumber(matchId * 7 + seasonYear);
        const rHt2 = seededNumber(matchId * 11 + seasonYear);

        const hg = Math.min(5, Math.floor(r1 * (2.6 + homeRankFactor * 1.6)));
        const ag = Math.min(4, Math.floor(r2 * (2.0 + awayRankFactor * 1.4)));

        const htH = Math.min(hg, Math.floor(rHt1 * (hg + 0.8)));
        const htA = Math.min(ag, Math.floor(rHt2 * (ag + 0.8)));

        const winner = hg > ag ? "HOME_TEAM" : hg < ag ? "AWAY_TEAM" : "DRAW";

        matches.push({
          id: matchId,
          utcDate: matchDate,
          status: "FINISHED",
          matchday: round + 1,
          homeTeam: { id: home.id, name: home.name, shortName: home.shortName, crest: home.crest },
          awayTeam: { id: away.id, name: away.name, shortName: away.shortName, crest: away.crest },
          score: {
            winner,
            duration: "REGULAR",
            fullTime: { home: hg, away: ag },
            halfTime: { home: htH, away: htA },
          },
        });

        const hRow = tableMap.get(home.id)!;
        const aRow = tableMap.get(away.id)!;
        hRow.played += 1;
        aRow.played += 1;
        hRow.gf += hg;
        hRow.ga += ag;
        aRow.gf += ag;
        aRow.ga += hg;

        if (hg > ag) {
          hRow.won += 1;
          hRow.points += 3;
          hRow.results.push("W");
          aRow.lost += 1;
          aRow.results.push("L");
        } else if (hg < ag) {
          aRow.won += 1;
          aRow.points += 3;
          aRow.results.push("W");
          hRow.lost += 1;
          hRow.results.push("L");
        } else {
          hRow.draw += 1;
          hRow.points += 1;
          hRow.results.push("D");
          aRow.draw += 1;
          aRow.points += 1;
          aRow.results.push("D");
        }
      } else {
        matches.push({
          id: matchId,
          utcDate: new Date(seasonYear, 11, 5 + (round - playedMatchdays) * 7).toISOString(),
          status: "SCHEDULED",
          matchday: round + 1,
          homeTeam: { id: home.id, name: home.name, shortName: home.shortName, crest: home.crest },
          awayTeam: { id: away.id, name: away.name, shortName: away.shortName, crest: away.crest },
          score: {
            winner: null,
            duration: "REGULAR",
            fullTime: { home: null, away: null },
          },
        });
      }
    }
  }

  const standings: StandingRow[] = Array.from(tableMap.values())
    .sort((a, b) => {
      if (b.points !== a.points) return b.points - a.points;
      const gdDiff = (b.gf - b.ga) - (a.gf - a.ga);
      if (gdDiff !== 0) return gdDiff;
      return b.gf - a.gf;
    })
    .map((entry, idx) => ({
      position: idx + 1,
      team: entry.team,
      playedGames: entry.played,
      won: entry.won,
      draw: entry.draw,
      lost: entry.lost,
      points: entry.points,
      goalsFor: entry.gf,
      goalsAgainst: entry.ga,
      goalDifference: entry.gf - entry.ga,
      form: entry.results.slice(-5).join(","),
    }));

  return {
    teams,
    matches,
    standings,
    scorers: seed.scorers,
  };
}
