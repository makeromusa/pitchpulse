import { Match, StandingRow, Scorer, TeamWrappedStats, MatchdayPoint } from "@/types/football";
import { getClubTheme } from "@/lib/club-themes";
import { LEAGUES } from "@/lib/constants";

export function computeTeamWrapped(
  teamName: string,
  teamCrest: string,
  leagueName: string,
  leagueCode: string,
  matches: Match[],
  scorers: Scorer[],
  standingsTable: StandingRow[] = [],
  teamShortName?: string,
  seasonLabel = "2026 / 2027"
): TeamWrappedStats {
  const theme = getClubTheme(teamName, leagueCode);
  const totalMatchdays = LEAGUES[leagueCode]?.totalMatchdays ?? 34;

  const teamMatches = matches.filter(
    (m) => m.homeTeam?.name === teamName || m.awayTeam?.name === teamName
  );

  const finishedMatches = teamMatches
    .filter(
      (m) =>
        m.status === "FINISHED" &&
        m.score?.fullTime?.home !== null &&
        m.score?.fullTime?.away !== null
    )
    .sort((a, b) => {
      if (a.matchday !== b.matchday) return a.matchday - b.matchday;
      return new Date(a.utcDate).getTime() - new Date(b.utcDate).getTime();
    });

  let wins = 0;
  let draws = 0;
  let losses = 0;
  let goalsFor = 0;
  let goalsAgainst = 0;
  let cleanSheets = 0;
  let failedToScore = 0;
  let bttsCount = 0;
  let over25Count = 0;

  let firstHalfGF = 0;
  let firstHalfGA = 0;
  let secondHalfGF = 0;
  let secondHalfGA = 0;
  let comebackWins = 0;
  let pointsDroppedFromLeading = 0;
  let hasHalfTimeData = false;

  const home = { played: 0, wins: 0, draws: 0, losses: 0, points: 0, gf: 0, ga: 0, cleanSheets: 0 };
  const away = { played: 0, wins: 0, draws: 0, losses: 0, points: 0, gf: 0, ga: 0, cleanSheets: 0 };

  let biggestWin: TeamWrappedStats["biggestWin"] = null;
  let toughestDefeat: TeamWrappedStats["toughestDefeat"] = null;
  let highestScoringMatch: TeamWrappedStats["highestScoringMatch"] = null;

  const recentForm: ("W" | "D" | "L")[] = [];
  const timeline: MatchdayPoint[] = [];

  // Streak trackers
  let curWin = 0;
  let longestWinStreak = 0;
  let curUnbeaten = 0;
  let longestUnbeatenStreak = 0;
  let curScoring = 0;
  let longestScoringStreak = 0;
  let curLoss = 0;

  let cumulativePoints = 0;
  let cumulativeGD = 0;

  for (const m of finishedMatches) {
    const isHome = m.homeTeam.name === teamName;
    const opponent = isHome
      ? m.awayTeam.shortName || m.awayTeam.name
      : m.homeTeam.shortName || m.homeTeam.name;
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
    if (gf > 0 && ga > 0) bttsCount += 1;
    if (gf + ga > 2) over25Count += 1;

    if (gf > 0) {
      curScoring += 1;
      if (curScoring > longestScoringStreak) longestScoringStreak = curScoring;
    } else {
      curScoring = 0;
    }

    // Half-time analytics
    const htHome = m.score.halfTime?.home;
    const htAway = m.score.halfTime?.away;
    if (htHome !== null && htHome !== undefined && htAway !== null && htAway !== undefined) {
      hasHalfTimeData = true;
      const htGF = isHome ? htHome : htAway;
      const htGA = isHome ? htAway : htHome;
      firstHalfGF += htGF;
      firstHalfGA += htGA;
      secondHalfGF += Math.max(0, gf - htGF);
      secondHalfGA += Math.max(0, ga - htGA);

      if (htGF < htGA && gf > ga) {
        comebackWins += 1;
      }
      if (htGF > htGA) {
        if (gf === ga) pointsDroppedFromLeading += 2;
        else if (gf < ga) pointsDroppedFromLeading += 3;
      }
    }

    let matchResult: "W" | "D" | "L" = "L";
    let pointsEarned = 0;

    if (gf > ga) {
      wins += 1;
      matchResult = "W";
      pointsEarned = 3;
      curWin += 1;
      curUnbeaten += 1;
      curLoss = 0;
      if (curWin > longestWinStreak) longestWinStreak = curWin;
      if (curUnbeaten > longestUnbeatenStreak) longestUnbeatenStreak = curUnbeaten;

      const margin = gf - ga;
      if (
        !biggestWin ||
        margin > biggestWin.margin ||
        (margin === biggestWin.margin && gf > parseInt(biggestWin.scoreline.split("-")[0]))
      ) {
        biggestWin = { opponent, scoreline: `${gf}-${ga}`, venue, date: dateFormatted, margin };
      }
    } else if (gf === ga) {
      draws += 1;
      matchResult = "D";
      pointsEarned = 1;
      curWin = 0;
      curUnbeaten += 1;
      curLoss = 0;
      if (curUnbeaten > longestUnbeatenStreak) longestUnbeatenStreak = curUnbeaten;
    } else {
      losses += 1;
      matchResult = "L";
      pointsEarned = 0;
      curWin = 0;
      curUnbeaten = 0;
      curLoss += 1;

      const margin = ga - gf;
      if (!toughestDefeat || margin > toughestDefeat.margin) {
        toughestDefeat = { opponent, scoreline: `${gf}-${ga}`, venue, date: dateFormatted, margin };
      }
    }

    cumulativePoints += pointsEarned;
    cumulativeGD += gf - ga;

    timeline.push({
      matchday: m.matchday,
      opponent,
      venue,
      scoreline: `${gf}-${ga}`,
      result: matchResult,
      pointsEarned,
      cumulativePoints,
      cumulativeGD,
      gf,
      ga,
      date: dateFormatted,
    });

    // Home / Away split
    const venueStats = isHome ? home : away;
    venueStats.played += 1;
    venueStats.gf += gf;
    venueStats.ga += ga;
    if (ga === 0) venueStats.cleanSheets += 1;
    if (matchResult === "W") {
      venueStats.wins += 1;
      venueStats.points += 3;
    } else if (matchResult === "D") {
      venueStats.draws += 1;
      venueStats.points += 1;
    } else {
      venueStats.losses += 1;
    }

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

  const ppg = matchesPlayed > 0 ? Number((points / matchesPlayed).toFixed(2)) : 0;
  const homePpg = home.played > 0 ? Number((home.points / home.played).toFixed(2)) : 0;
  const awayPpg = away.played > 0 ? Number((away.points / away.played).toFixed(2)) : 0;
  const projectedPoints = Math.round(ppg * totalMatchdays);

  const scoringConsistency =
    matchesPlayed > 0 ? Math.round(((matchesPlayed - failedToScore) / matchesPlayed) * 100) : 0;
  const bttsRate = matchesPlayed > 0 ? Math.round((bttsCount / matchesPlayed) * 100) : 0;
  const over25Rate = matchesPlayed > 0 ? Math.round((over25Count / matchesPlayed) * 100) : 0;

  // Current streak label
  let currentStreakLabel = "Season Opener";
  let currentStreakTone: TeamWrappedStats["streaks"]["currentStreakTone"] = "neutral";
  if (curWin >= 2) {
    currentStreakLabel = `${curWin}-Match Win Streak`;
    currentStreakTone = "win";
  } else if (curUnbeaten >= 3) {
    currentStreakLabel = `${curUnbeaten} Unbeaten`;
    currentStreakTone = "unbeaten";
  } else if (curLoss >= 2) {
    currentStreakLabel = `${curLoss}-Match Skid`;
    currentStreakTone = "loss";
  } else if (recentForm.length > 0) {
    const last = recentForm[recentForm.length - 1];
    currentStreakLabel = last === "W" ? "Won Last Match" : last === "D" ? "Drew Last Match" : "Lost Last Match";
    currentStreakTone = last === "W" ? "win" : last === "L" ? "loss" : "neutral";
  }

  // League context
  const teamRow = standingsTable.find((r) => r.team.name === teamName);
  const leaderPoints = standingsTable.length > 0 ? standingsTable[0].points : null;
  const attackSorted = [...standingsTable].sort((a, b) => b.goalsFor - a.goalsFor);
  const defenseSorted = [...standingsTable].sort((a, b) => a.goalsAgainst - b.goalsAgainst);
  const attackIdx = attackSorted.findIndex((r) => r.team.name === teamName);
  const defenseIdx = defenseSorted.findIndex((r) => r.team.name === teamName);

  const leagueContext = {
    rank: teamRow?.position ?? null,
    totalTeams: standingsTable.length,
    attackRank: attackIdx >= 0 ? attackIdx + 1 : null,
    defenseRank: defenseIdx >= 0 ? defenseIdx + 1 : null,
    gapToLeader: teamRow && leaderPoints !== null ? leaderPoints - teamRow.points : null,
  };

  // Club Top Scorer
  const clubScorer = scorers.find((s) => s.team?.name === teamName);
  const topScorer = clubScorer
    ? { name: clubScorer.player.name, goals: clubScorer.goals, assists: clubScorer.assists ?? 0 }
    : null;

  // Archetype Persona
  let archetype = {
    title: "The Tacticians",
    subtitle: "Disciplined & Balanced",
    description: "Methodical build-up, organized pressing, and steady points accumulation.",
    emoji: "♟️",
  };

  if (winRate >= 68) {
    archetype = {
      title: "The Unstoppable Juggernauts",
      subtitle: "Title-Contending Dominance",
      description: `Averaging ${ppg} points per game and outscoring opponents with ruthless consistency.`,
      emoji: "👑",
    };
  } else if (comebackWins >= 3) {
    archetype = {
      title: "The Comeback Kings",
      subtitle: "Never-Say-Die Mentality",
      description: `Turned ${comebackWins} half-time deficits into full-time victories. Built for late drama.`,
      emoji: "🔥",
    };
  } else if (cleanSheets >= matchesPlayed * 0.38 && matchesPlayed >= 5) {
    archetype = {
      title: "The Iron Wall",
      subtitle: "Defensive Masterclass",
      description: `${cleanSheets} shutouts locked down at the back. Breaking them down is a nightmare.`,
      emoji: "🛡️",
    };
  } else if (avgGoalsScored >= 2.15) {
    archetype = {
      title: "The Chaos Merchants",
      subtitle: "All-Out Attack",
      description: `${avgGoalsScored} goals per game and ${over25Rate}% high-scoring thrillers. Pure entertainment.`,
      emoji: "⚡",
    };
  } else if (home.played >= 4 && homePpg - awayPpg >= 0.75) {
    archetype = {
      title: "The Fortress",
      subtitle: "Home Turf Dominance",
      description: `Picking up ${homePpg} PPG at home vs ${awayPpg} PPG away — untouchable in front of their own fans.`,
      emoji: "🏰",
    };
  } else if (draws >= matchesPlayed * 0.33 && matchesPlayed >= 6) {
    archetype = {
      title: "The Stalemate Specialists",
      subtitle: "Hard to Beat",
      description: "Masters of sharing the spoils and frustrating favorites until the final whistle.",
      emoji: "🤝",
    };
  }

  return {
    teamName,
    teamShortName: teamShortName || teamName,
    teamCrest,
    leagueName,
    leagueCode,
    seasonLabel,
    theme,
    matchesPlayed,
    wins,
    draws,
    losses,
    points,
    pointsPercentage,
    winRate,
    ppg,
    homePpg,
    awayPpg,
    projectedPoints,
    goalsFor,
    goalsAgainst,
    goalDifference,
    avgGoalsScored,
    avgGoalsConceded,
    cleanSheets,
    failedToScore,
    scoringConsistency,
    bttsRate,
    over25Rate,
    halfSplits: {
      firstHalfGF,
      firstHalfGA,
      secondHalfGF,
      secondHalfGA,
      comebackWins,
      pointsDroppedFromLeading,
      hasHalfTimeData,
    },
    streaks: {
      longestWinStreak,
      longestUnbeatenStreak,
      longestScoringStreak,
      currentStreakLabel,
      currentStreakTone,
    },
    leagueContext,
    home,
    away,
    timeline,
    biggestWin,
    toughestDefeat,
    highestScoringMatch,
    recentForm: recentForm.slice(-5),
    archetype,
    topScorer,
  };
}
