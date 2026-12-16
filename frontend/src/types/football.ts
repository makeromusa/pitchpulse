export type LeagueCode = 'BL1' | 'PL' | 'PD' | 'SA' | 'FL1';

export type NavTab =
  | 'overview'
  | 'matches'
  | 'standings'
  | 'compare'
  | 'scorers'
  | 'highlights';

export interface Team {
  id: number;
  name: string;
  shortName?: string;
  tla?: string;
  crest?: string;
}

export interface StandingRow {
  position: number;
  team: Team;
  playedGames: number;
  won: number;
  draw: number;
  lost: number;
  points: number;
  goalsFor: number;
  goalsAgainst: number;
  goalDifference: number;
  form?: string | null;
}

export interface ScoreBreakdown {
  home: number | null;
  away: number | null;
}

export interface MatchScore {
  winner?: string | null;
  fullTime?: ScoreBreakdown;
  halfTime?: ScoreBreakdown;
}

export interface Match {
  id: number;
  utcDate: string;
  status: string;
  matchday: number;
  homeTeam: Team;
  awayTeam: Team;
  score: MatchScore;
}

export interface ScorerPlayer {
  id: number;
  name: string;
  nationality?: string;
}

export interface Scorer {
  player: ScorerPlayer;
  team: Team;
  goals: number;
  assists?: number | null;
}

export interface FootballResponse {
  source: string;
  league: LeagueCode | string;
  season: number;
  seasonLabel: string;
  teams: Team[];
  standings: StandingRow[];
  matches: Match[];
  scorers: Scorer[];
}

export interface HighlightVideo {
  id: string;
  title: string;
  thumbnail: string;
  channelTitle: string;
  publishedAt: string;
}

export interface HighlightsResponse {
  source: string;
  videos: HighlightVideo[];
}

export interface TimelinePoint {
  matchday: number;
  date: string;
  opponent: string;
  opponentTla?: string;
  isHome: boolean;
  goalsFor: number;
  goalsAgainst: number;
  result: 'W' | 'D' | 'L';
  pointsEarned: number;
  cumulativePoints: number;
  cumulativeGoalDiff: number;
}

export interface NotableMatch {
  opponent: string;
  score: string;
  date: string;
  matchday: number;
  isHome: boolean;
  margin: number;
}

export interface SplitRecord {
  played: number;
  won: number;
  draw: number;
  lost: number;
  goalsFor: number;
  goalsAgainst: number;
  points: number;
}

export interface ClubArchetype {
  title: string;
  tagline: string;
  badge: string;
}

export interface WrappedStats {
  team: Team;
  league: string;
  season: number;
  seasonLabel: string;
  position: number;
  totalTeams: number;
  playedGames: number;
  totalSeasonMatches: number;
  won: number;
  draw: number;
  lost: number;
  points: number;
  goalsFor: number;
  goalsAgainst: number;
  goalDifference: number;
  ppg: number;
  projectedPoints: number;
  winRate: number;
  attackRank: number;
  defenseRank: number;
  cleanSheets: number;
  failedToScore: number;
  comebackWins: number;
  pointsLostFromWinning: number;
  firstHalfGoalsFor: number;
  firstHalfGoalsAgainst: number;
  secondHalfGoalsFor: number;
  secondHalfGoalsAgainst: number;
  currentStreak: string;
  longestWinStreak: number;
  longestUnbeatenStreak: number;
  last5Form: Array<'W' | 'D' | 'L'>;
  homeRecord: SplitRecord;
  awayRecord: SplitRecord;
  biggestWin: NotableMatch | null;
  toughestDefeat: NotableMatch | null;
  topScorer: Scorer | null;
  timeline: TimelinePoint[];
  archetype: ClubArchetype;
}

export interface ClubTheme {
  primary: string;
  secondary: string;
  glow: string;
}
