import {
  ClubArchetype,
  FootballResponse,
  NotableMatch,
  SplitRecord,
  Team,
  TimelinePoint,
  WrappedStats,
} from '../types/football';

function emptySplit(): SplitRecord {
  return { played: 0, won: 0, draw: 0, lost: 0, goalsFor: 0, goalsAgainst: 0, points: 0 };
}

function deriveArchetype(stats: {
  position: number;
  totalTeams: number;
  attackRank: number;
  defenseRank: number;
  comebackWins: number;
  ppg: number;
  goalsFor: number;
  playedGames: number;
}): ClubArchetype {
  const { position, totalTeams, attackRank, defenseRank, comebackWins, ppg, goalsFor, playedGames } = stats;
  const gpg = playedGames > 0 ? goalsFor / playedGames : 0;

  if (position === 1 && ppg >= 2.2) {
    return {
      title: 'Clinical Juggernaut',
      tagline: 'Setting the pace at the summit with ruthless efficiency.',
      badge: 'TITLE PACE',
    };
  }
  if (attackRank <= 2 && gpg >= 2.1) {
    return {
      title: 'High-Octane Attack',
      tagline: 'Relentless forward pressure and elite goal production.',
      badge: 'ELITE ATTACK',
    };
  }
  if (defenseRank <= 2) {
    return {
      title: 'Fortress Defense',
      tagline: 'Built on discipline, structure, and clean-sheet control.',
      badge: 'IRON BACKLINE',
    };
  }
  if (comebackWins >= 3) {
    return {
      title: 'Comeback Kings',
      tagline: 'Never beaten until the final whistle blows.',
      badge: 'MENTALITY MONSTERS',
    };
  }
  if (position <= Math.max(4, Math.round(totalTeams * 0.25))) {
    return {
      title: 'European Contender',
      tagline: 'Consistent top-flight pedigree chasing continental nights.',
      badge: 'UCL CHASER',
    };
  }
  return {
    title: 'Resilient Challenger',
    tagline: 'Battling across every matchday with grit and ambition.',
    badge: 'SEASON STORY',
  };
}

export function computeClubWrapped(data: FootballResponse, teamName: string): WrappedStats {
  const standing =
    data.standings.find((s) => s.team.name === teamName) ??
    data.standings.find((s) => s.team.shortName === teamName) ??
    data.standings[0];

  const team: Team = standing?.team ??
    data.teams.find((t) => t.name === teamName) ??
    data.teams[0] ?? { id: 0, name: teamName };

  const totalTeams = Math.max(data.standings.length || data.teams.length || 18, 2);
  const totalSeasonMatches = (totalTeams - 1) * 2;

  // Attack & defense ranks across league standings
  const byAttack = [...data.standings].sort((a, b) => b.goalsFor - a.goalsFor || a.position - b.position);
  const byDefense = [...data.standings].sort((a, b) => a.goalsAgainst - b.goalsAgainst || a.position - b.position);
  const attackRank = Math.max(1, byAttack.findIndex((s) => s.team.id === team.id) + 1);
  const defenseRank = Math.max(1, byDefense.findIndex((s) => s.team.id === team.id) + 1);

  const clubMatches = data.matches
    .filter(
      (m) =>
        m.status === 'FINISHED' &&
        (m.homeTeam.id === team.id ||
          m.awayTeam.id === team.id ||
          m.homeTeam.name === team.name ||
          m.awayTeam.name === team.name)
    )
    .sort((a, b) => a.matchday - b.matchday || new Date(a.utcDate).getTime() - new Date(b.utcDate).getTime());

  const homeRecord = emptySplit();
  const awayRecord = emptySplit();
  const timeline: TimelinePoint[] = [];

  let cleanSheets = 0;
  let failedToScore = 0;
  let comebackWins = 0;
  let pointsLostFromWinning = 0;
  let firstHalfGoalsFor = 0;
  let firstHalfGoalsAgainst = 0;
  let secondHalfGoalsFor = 0;
  let secondHalfGoalsAgainst = 0;

  let cumulativePoints = 0;
  let cumulativeGoalDiff = 0;

  let winStreak = 0;
  let longestWinStreak = 0;
  let unbeatenStreak = 0;
  let longestUnbeatenStreak = 0;

  let biggestWin: NotableMatch | null = null;
  let toughestDefeat: NotableMatch | null = null;

  for (const m of clubMatches) {
    const isHome = m.homeTeam.id === team.id || m.homeTeam.name === team.name;
    const ftHome = m.score.fullTime?.home;
    const ftAway = m.score.fullTime?.away;
    if (ftHome == null || ftAway == null) continue;

    const gf = isHome ? ftHome : ftAway;
    const ga = isHome ? ftAway : ftHome;
    const opponentTeam = isHome ? m.awayTeam : m.homeTeam;
    const opponent = opponentTeam.shortName || opponentTeam.name;

    const result: 'W' | 'D' | 'L' = gf > ga ? 'W' : gf === ga ? 'D' : 'L';
    const pts = result === 'W' ? 3 : result === 'D' ? 1 : 0;

    cumulativePoints += pts;
    cumulativeGoalDiff += gf - ga;

    timeline.push({
      matchday: m.matchday,
      date: m.utcDate,
      opponent,
      opponentTla: opponentTeam.tla,
      isHome,
      goalsFor: gf,
      goalsAgainst: ga,
      result,
      pointsEarned: pts,
      cumulativePoints,
      cumulativeGoalDiff,
    });

    const split = isHome ? homeRecord : awayRecord;
    split.played += 1;
    split.goalsFor += gf;
    split.goalsAgainst += ga;
    split.points += pts;
    if (result === 'W') split.won += 1;
    else if (result === 'D') split.draw += 1;
    else split.lost += 1;

    if (ga === 0) cleanSheets += 1;
    if (gf === 0) failedToScore += 1;

    // Half-time splits
    const htHome = m.score.halfTime?.home;
    const htAway = m.score.halfTime?.away;
    if (htHome != null && htAway != null) {
      const htGf = isHome ? htHome : htAway;
      const htGa = isHome ? htAway : htHome;
      firstHalfGoalsFor += htGf;
      firstHalfGoalsAgainst += htGa;
      secondHalfGoalsFor += Math.max(0, gf - htGf);
      secondHalfGoalsAgainst += Math.max(0, ga - htGa);

      if (htGf < htGa && result === 'W') comebackWins += 1;
      if (htGf > htGa && result !== 'W') pointsLostFromWinning += result === 'D' ? 2 : 3;
    }

    // Streaks
    if (result === 'W') {
      winStreak += 1;
      unbeatenStreak += 1;
    } else if (result === 'D') {
      winStreak = 0;
      unbeatenStreak += 1;
    } else {
      winStreak = 0;
      unbeatenStreak = 0;
    }
    if (winStreak > longestWinStreak) longestWinStreak = winStreak;
    if (unbeatenStreak > longestUnbeatenStreak) longestUnbeatenStreak = unbeatenStreak;

    // Notable matches
    const margin = gf - ga;
    if (margin > 0) {
      if (!biggestWin || margin > biggestWin.margin || (margin === biggestWin.margin && gf > Number(biggestWin.score.split('-')[0]))) {
        biggestWin = {
          opponent,
          score: `${gf}-${ga}`,
          date: m.utcDate,
          matchday: m.matchday,
          isHome,
          margin,
        };
      }
    } else if (margin < 0) {
      const lossMargin = Math.abs(margin);
      if (!toughestDefeat || lossMargin > toughestDefeat.margin) {
        toughestDefeat = {
          opponent,
          score: `${gf}-${ga}`,
          date: m.utcDate,
          matchday: m.matchday,
          isHome,
          margin: lossMargin,
        };
      }
    }
  }

  // Current streak label
  let currentStreak = '—';
  if (timeline.length > 0) {
    const lastRes = timeline[timeline.length - 1].result;
    let count = 0;
    for (let i = timeline.length - 1; i >= 0; i -= 1) {
      if (timeline[i].result === lastRes) count += 1;
      else break;
    }
    currentStreak = `${lastRes}${count}`;
  }

  const last5Form = timeline.slice(-5).map((t) => t.result);
  const playedGames = standing?.playedGames ?? timeline.length;
  const won = standing?.won ?? homeRecord.won + awayRecord.won;
  const draw = standing?.draw ?? homeRecord.draw + awayRecord.draw;
  const lost = standing?.lost ?? homeRecord.lost + awayRecord.lost;
  const points = standing?.points ?? cumulativePoints;
  const goalsFor = standing?.goalsFor ?? homeRecord.goalsFor + awayRecord.goalsFor;
  const goalsAgainst = standing?.goalsAgainst ?? homeRecord.goalsAgainst + awayRecord.goalsAgainst;
  const goalDifference = standing?.goalDifference ?? goalsFor - goalsAgainst;
  const position = standing?.position ?? 1;

  const ppg = playedGames > 0 ? Number((points / playedGames).toFixed(2)) : 0;
  const projectedPoints = Math.round(ppg * totalSeasonMatches);
  const winRate = playedGames > 0 ? Math.round((won / playedGames) * 100) : 0;

  const topScorer =
    data.scorers
      .filter((s) => s.team.id === team.id || s.team.name === team.name)
      .sort((a, b) => b.goals - a.goals)[0] ?? null;

  return {
    team,
    league: data.league,
    season: data.season,
    seasonLabel: data.seasonLabel,
    position,
    totalTeams,
    playedGames,
    totalSeasonMatches,
    won,
    draw,
    lost,
    points,
    goalsFor,
    goalsAgainst,
    goalDifference,
    ppg,
    projectedPoints,
    winRate,
    attackRank,
    defenseRank,
    cleanSheets,
    failedToScore,
    comebackWins,
    pointsLostFromWinning,
    firstHalfGoalsFor,
    firstHalfGoalsAgainst,
    secondHalfGoalsFor,
    secondHalfGoalsAgainst,
    currentStreak,
    longestWinStreak,
    longestUnbeatenStreak,
    last5Form,
    homeRecord,
    awayRecord,
    biggestWin,
    toughestDefeat,
    topScorer,
    timeline,
    archetype: deriveArchetype({
      position,
      totalTeams,
      attackRank,
      defenseRank,
      comebackWins,
      ppg,
      goalsFor,
      playedGames,
    }),
  };
}
