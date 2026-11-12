export interface League {
  code: string;
  name: string;
  country: string;
  flag: string;
  tier: number;
}

export interface Team {
  id: number;
  name: string;
  shortName: string;
  tla: string;
  crest: string;
}

export interface MatchScore {
  home: number | null;
  away: number | null;
}

export interface Match {
  id: number;
  utcDate: string;
  status: "FINISHED" | "SCHEDULED" | "LIVE" | "IN_PLAY" | "PAUSED" | "POSTPONED" | "SUSPENDED" | "CANCELLED";
  matchday: number;
  homeTeam: {
    id: number;
    name: string;
    shortName?: string;
    crest: string;
  };
  awayTeam: {
    id: number;
    name: string;
    shortName?: string;
    crest: string;
  };
  score: {
    winner: "HOME_TEAM" | "AWAY_TEAM" | "DRAW" | null;
    duration: string;
    fullTime: MatchScore;
    halfTime?: MatchScore;
  };
}

export interface StandingRow {
  position: number;
  team: {
    id: number;
    name: string;
    shortName: string;
    tla: string;
    crest: string;
  };
  playedGames: number;
  form?: string;
  won: number;
  draw: number;
  lost: number;
  points: number;
  goalsFor: number;
  goalsAgainst: number;
  goalDifference: number;
}

export interface Scorer {
  player: {
    id: number;
    name: string;
    nationality: string;
    section?: string;
  };
  team: {
    id: number;
    name: string;
    crest: string;
  };
  goals: number;
  assists?: number | null;
  penalties?: number | null;
}

export interface VideoHighlight {
  id: string;
  title: string;
  thumbnail: string;
  channelTitle: string;
  publishedAt: string;
}

export interface TeamWrappedStats {
  teamName: string;
  teamCrest: string;
  leagueName: string;
  leagueCode: string;
  seasonLabel: string;
  
  // Core totals
  matchesPlayed: number;
  wins: number;
  draws: number;
  losses: number;
  points: number;
  pointsPercentage: number;
  winRate: number;
  
  // Goals
  goalsFor: number;
  goalsAgainst: number;
  goalDifference: number;
  avgGoalsScored: number;
  avgGoalsConceded: number;
  cleanSheets: number;
  failedToScore: number;

  // Home vs Away
  home: {
    played: number;
    wins: number;
    draws: number;
    losses: number;
    points: number;
    gf: number;
    ga: number;
  };
  away: {
    played: number;
    wins: number;
    draws: number;
    losses: number;
    points: number;
    gf: number;
    ga: number;
  };

  // Story highlights
  biggestWin: {
    opponent: string;
    scoreline: string;
    venue: "Home" | "Away";
    date: string;
    margin: number;
  } | null;
  toughestDefeat: {
    opponent: string;
    scoreline: string;
    venue: "Home" | "Away";
    date: string;
    margin: number;
  } | null;
  highestScoringMatch: {
    opponent: string;
    scoreline: string;
    totalGoals: number;
    venue: "Home" | "Away";
    date: string;
    result: "Win" | "Draw" | "Loss";
  } | null;

  // Recent Form
  recentForm: ("W" | "D" | "L")[];
  
  // Persona / Archetype
  archetype: {
    title: string;
    description: string;
    badgeColor: string;
    emoji: string;
  };

  // Club top scorer
  topScorer: {
    name: string;
    goals: number;
  } | null;
}
