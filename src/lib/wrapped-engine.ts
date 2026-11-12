import { Match, StandingRow, Scorer, TeamWrappedStats } from "@/types/football";

export function computeTeamWrapped(
  teamName: string,
  teamCrest: string,
  leagueName: string,
  leagueCode: string,
  matches: Match[],
  scorers: Scorer[],
  standingsTable: StandingRow[] = []
): TeamWrappedStats {
  // 1. FILTER ONLY FINISHED MATCHES (Fixes the unplayed matches bug!)
  const teamMatches = matches.filter(
    (m) =>
      m.homeTeam?.name === teamName || m.awayTeam?.name === teamName
  );

  const finishedMatches = teamMatches
    .filter((m) => m.status === "FINISHED" && m.score?.fullTime?.home !== null && m.score?.fullTime?.away !== null)
    .sort((a, b) => new Date(a.utcDate).getTime() - new Date(b.utcDate).getTime());

  let wins = 0;
  let draws = 0;
  let losses = 0;
  let goalsFor = 0;
  let goalsAgainst = 0;
  let cleanSheets = 0;
  let failedToScore = 0;

  const home = { played: 0, wins: 0, draws: 0, losses: 0, points: 0, gf: 0, ga: 0 };
  const away = { played: 0, wins: 0, draws: 0, losses: 0, points: 0, gf: 0, ga: 0 };

  let biggestWin: TeamWrappedStats["biggestWin"] = null;
  let toughestDefeat: TeamWrappedStats["toughestDefeat"] = null;
  let highestScoringMatch: TeamWrappedStats["highestScoringMatch"] = null;

  const recentForm: ("W" | "D" | "L")[] = [];

  for (const m of finishedMatches) {
    const isHome = m.homeTeam.name === teamName;
    const opponent = isHome ? m.awayTeam.name : m.homeTeam.name;
    const gf = (isHome ? m.score.fullTime.home : m.score.fullTime.away) ?? 0;
    const ga = (isHome ? m.score.fullTime.away : m.score.fullTime.home) ?? 0;
    const venue: "Home" | "Away" = isHome ? "Home" : "Away";
    const dateFormatted = new Date(m.utcDate).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    });

    goalsFor += gf;
    goalsAgainst += ga;

    if (ga === 0) cleanSheets += 1;
    if (gf === 0) failedToScore += 1;

    let matchResult: "W" | "D" | "L" = "L";

    if (gf > ga) {
      wins += 1;
      matchResult = "W";
      const margin = gf - ga;
      if (!biggestWin || margin > biggestWin.margin || (margin === biggestWin.margin && gf > parseInt(biggestWin.scoreline.split("-")[0]))) {
        biggestWin = {
          opponent,
          scoreline: `${gf}-${ga}`,
          venue,
          date: dateFormatted,
          margin,
        };
      }
    } else if (gf === ga) {
      draws += 1;
      matchResult = "D";
    } else {
      losses += 1;
      matchResult = "L";
      const margin = ga - gf;
      if (!toughestDefeat || margin > toughestDefeat.margin) {
        toughestDefeat = {
          opponent,
          scoreline: `${gf}-${ga}`,
          venue,
          date: dateFormatted,
          margin,
        };
      }
    }

    // Split stats
    const venueStats = isHome ? home : away;
    venueStats.played += 1;
    venueStats.gf += gf;
    venueStats.ga += ga;
    if (matchResult === "W") {
      venueStats.wins += 1;
      venueStats.points += 3;
    } else if (matchResult === "D") {
      venueStats.draws += 1;
      venueStats.points += 1;
    } else {
      venueStats.losses += 1;
    }

    // High scorer
    const totalGoals = gf + ga;
    if (!highestScoringMatch || totalGoals > highestScoringMatch.totalGoals) {
      highestScoringMatch = {
        opponent,
        scoreline: `${gf}-${ga}`,
        totalGoals,
        venue,
        date: dateFormatted,
        result: matchResult === "W" ? "Win" : matchResult === "D" ? "Draw" : "Loss",
      };
    }

    recentForm.push(matchResult);
  }

  const matchesPlayed = finishedMatches.length;
  const points = wins * 3 + draws;
  const maxPossiblePoints = matchesPlayed * 3;
  const pointsPercentage = maxPossiblePoints > 0 ? Math.round((points / maxPossiblePoints) * 100) : 0;
  const winRate = matchesPlayed > 0 ? Math.round((wins / matchesPlayed) * 100) : 0;
  const avgGoalsScored = matchesPlayed > 0 ? Number((goalsFor / matchesPlayed).toFixed(2)) : 0;
  const avgGoalsConceded = matchesPlayed > 0 ? Number((goalsAgainst / matchesPlayed).toFixed(2)) : 0;
  const goalDifference = goalsFor - goalsAgainst;

  // Club Top Scorer
  const clubScorer = scorers.find((s) => s.team?.name === teamName);
  const topScorer = clubScorer
    ? { name: clubScorer.player.name, goals: clubScorer.goals }
    : null;

  // Archetype Persona
  let archetype = {
    title: "The Grinders",
    description: "Hard-fought fixtures and pragmatic tactical football all season long.",
    badgeColor: "from-blue-500 to-indigo-600",
    emoji: "⚔️",
  };

  if (winRate >= 70) {
    archetype = {
      title: "The Unstoppable Juggernauts",
      description: "Relentless winning machine tearing defenses apart week in, week out.",
      badgeColor: "from-amber-400 to-yellow-600",
      emoji: "👑",
    };
  } else if (cleanSheets >= matchesPlayed * 0.4 && matchesPlayed >= 5) {
    archetype = {
      title: "The Iron Wall",
      description: "Impenetrable defensive masters with an elite clean sheet record.",
      badgeColor: "from-emerald-500 to-teal-700",
      emoji: "🛡️",
    };
  } else if (avgGoalsScored >= 2.2) {
    archetype = {
      title: "The Chaos Merchants",
      description: "High-octane football with thrilling goal-fests every single matchday.",
      badgeColor: "from-rose-500 to-red-700",
      emoji: "⚡",
    };
  } else if (home.played > 0 && home.wins / home.played >= 0.75) {
    archetype = {
      title: "The Fortress",
      description: "Unbeatable on home soil. Visitors dread stepping onto their turf.",
      badgeColor: "from-purple-500 to-indigo-800",
      emoji: "🏰",
    };
  } else if (draws >= matchesPlayed * 0.35 && matchesPlayed >= 6) {
    archetype = {
      title: "The Stalemate Specialists",
      description: "Masters of sharing the spoils and frustrating opponents until the final whistle.",
      badgeColor: "from-cyan-500 to-blue-600",
      emoji: "🤝",
    };
  }

  return {
    teamName,
    teamCrest,
    leagueName,
    leagueCode,
    seasonLabel: "2024 / 2025",
    matchesPlayed,
    wins,
    draws,
    losses,
    points,
    pointsPercentage,
    winRate,
    goalsFor,
    goalsAgainst,
    goalDifference,
    avgGoalsScored,
    avgGoalsConceded,
    cleanSheets,
    failedToScore,
    home,
    away,
    biggestWin,
    toughestDefeat,
    highestScoringMatch,
    recentForm: recentForm.slice(-5),
    archetype,
    topScorer,
  };
}
