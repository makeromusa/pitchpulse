import { ClubTheme, LeagueCode } from '../types/football';

export interface LeagueConfig {
  code: LeagueCode;
  name: string;
  country: string;
  uclSpots: number;
  uelSpots: number;
  relegationSpots: number;
}

export const LEAGUES: LeagueConfig[] = [
  { code: 'PL', name: 'Premier League', country: 'England', uclSpots: 4, uelSpots: 2, relegationSpots: 3 },
  { code: 'BL1', name: 'Bundesliga', country: 'Germany', uclSpots: 4, uelSpots: 2, relegationSpots: 3 },
  { code: 'PD', name: 'La Liga', country: 'Spain', uclSpots: 4, uelSpots: 2, relegationSpots: 3 },
  { code: 'SA', name: 'Serie A', country: 'Italy', uclSpots: 4, uelSpots: 2, relegationSpots: 3 },
  { code: 'FL1', name: 'Ligue 1', country: 'France', uclSpots: 3, uelSpots: 2, relegationSpots: 3 },
];

export interface SeasonOption {
  value: number;
  label: string;
}

export const SEASONS: SeasonOption[] = Array.from({ length: 12 }, (_, idx) => {
  const startYear = 2026 - idx;
  const endShort = String((startYear + 1) % 100).padStart(2, '0');
  return {
    value: startYear,
    label: `${startYear}/${endShort}`,
  };
});

const CLUB_THEMES: Record<string, ClubTheme> = {
  // Bundesliga
  'FC Bayern München': { primary: '#DC052D', secondary: '#0066B2', glow: 'rgba(220, 5, 45, 0.34)' },
  'Bayer 04 Leverkusen': { primary: '#E32221', secondary: '#1A1A1A', glow: 'rgba(227, 34, 33, 0.32)' },
  'Borussia Dortmund': { primary: '#FDE100', secondary: '#111111', glow: 'rgba(253, 225, 0, 0.28)' },
  'RB Leipzig': { primary: '#DD0741', secondary: '#001F47', glow: 'rgba(221, 7, 65, 0.32)' },
  'Eintracht Frankfurt': { primary: '#E1000F', secondary: '#1B1B1B', glow: 'rgba(225, 0, 15, 0.30)' },
  'VfB Stuttgart': { primary: '#E32219', secondary: '#FFFFFF', glow: 'rgba(227, 34, 25, 0.30)' },
  'SC Freiburg': { primary: '#D91A21', secondary: '#1D1D1B', glow: 'rgba(217, 26, 33, 0.28)' },
  'Borussia Mönchengladbach': { primary: '#16A34A', secondary: '#111111', glow: 'rgba(22, 163, 74, 0.28)' },
  'VfL Wolfsburg': { primary: '#65B32E', secondary: '#0B3B24', glow: 'rgba(101, 179, 46, 0.28)' },
  'SV Werder Bremen': { primary: '#1D9053', secondary: '#FFFFFF', glow: 'rgba(29, 144, 83, 0.28)' },

  // Premier League
  'Arsenal FC': { primary: '#EF0107', secondary: '#063672', glow: 'rgba(239, 1, 7, 0.34)' },
  'Liverpool FC': { primary: '#C8102E', secondary: '#00B2A9', glow: 'rgba(200, 16, 46, 0.34)' },
  'Manchester City FC': { primary: '#6CABDD', secondary: '#1C2C5B', glow: 'rgba(108, 171, 221, 0.34)' },
  'Chelsea FC': { primary: '#034694', secondary: '#DBA111', glow: 'rgba(3, 70, 148, 0.34)' },
  'Manchester United FC': { primary: '#DA291C', secondary: '#FBE122', glow: 'rgba(218, 41, 28, 0.34)' },
  'Tottenham Hotspur FC': { primary: '#3B82F6', secondary: '#132257', glow: 'rgba(59, 130, 246, 0.30)' },
  'Newcastle United FC': { primary: '#38BDF8', secondary: '#241F20', glow: 'rgba(56, 189, 248, 0.28)' },
  'Aston Villa FC': { primary: '#95BFE5', secondary: '#670E36', glow: 'rgba(149, 191, 229, 0.30)' },

  // La Liga
  'Real Madrid CF': { primary: '#FEBE10', secondary: '#00529F', glow: 'rgba(254, 190, 16, 0.30)' },
  'FC Barcelona': { primary: '#A50044', secondary: '#004D98', glow: 'rgba(165, 0, 68, 0.34)' },
  'Club Atlético de Madrid': { primary: '#CB3524', secondary: '#1B3A70', glow: 'rgba(203, 53, 36, 0.32)' },
  'Athletic Club': { primary: '#EE2523', secondary: '#1D1D1D', glow: 'rgba(238, 37, 35, 0.30)' },
  'Real Sociedad de Fútbol': { primary: '#0067B1', secondary: '#FFFFFF', glow: 'rgba(0, 103, 177, 0.30)' },
  'Villarreal CF': { primary: '#FBE100', secondary: '#005187', glow: 'rgba(251, 225, 0, 0.28)' },

  // Serie A
  'FC Internazionale Milano': { primary: '#010E80', secondary: '#009BDB', glow: 'rgba(0, 155, 219, 0.34)' },
  'AC Milan': { primary: '#FB090B', secondary: '#111111', glow: 'rgba(251, 9, 11, 0.34)' },
  'Juventus FC': { primary: '#E2E8F0', secondary: '#111111', glow: 'rgba(226, 232, 240, 0.24)' },
  'SSC Napoli': { primary: '#12A0D7', secondary: '#003C82', glow: 'rgba(18, 160, 215, 0.34)' },
  'AS Roma': { primary: '#8E1F2F', secondary: '#F0BC42', glow: 'rgba(142, 31, 47, 0.34)' },
  'Atalanta BC': { primary: '#1E71B8', secondary: '#111111', glow: 'rgba(30, 113, 184, 0.32)' },

  // Ligue 1
  'Paris Saint-Germain FC': { primary: '#004170', secondary: '#DA291C', glow: 'rgba(218, 41, 28, 0.32)' },
  'Olympique de Marseille': { primary: '#2FAEE0', secondary: '#FFFFFF', glow: 'rgba(47, 174, 224, 0.32)' },
  'AS Monaco FC': { primary: '#E1001A', secondary: '#FFFFFF', glow: 'rgba(225, 0, 26, 0.32)' },
  'Olympique Lyonnais': { primary: '#14387F', secondary: '#DA291C', glow: 'rgba(20, 56, 127, 0.32)' },
  'LOSC Lille': { primary: '#E01E13', secondary: '#001F5C', glow: 'rgba(224, 30, 19, 0.32)' },
};

export function getClubTheme(teamName: string): ClubTheme {
  if (CLUB_THEMES[teamName]) {
    return CLUB_THEMES[teamName];
  }

  // Partial name match
  const lower = teamName.toLowerCase();
  for (const [key, theme] of Object.entries(CLUB_THEMES)) {
    if (key.toLowerCase().includes(lower) || lower.includes(key.toLowerCase().replace(/\s+fc$|\s+cf$/, ''))) {
      return theme;
    }
  }

  // Deterministic fallback based on name hash
  let hash = 0;
  for (let i = 0; i < teamName.length; i += 1) {
    hash = teamName.charCodeAt(i) + ((hash << 5) - hash);
  }
  const hue = Math.abs(hash) % 360;
  return {
    primary: `hsl(${hue}, 78%, 54%)`,
    secondary: `hsl(${(hue + 210) % 360}, 65%, 45%)`,
    glow: `hsla(${hue}, 78%, 54%, 0.30)`,
  };
}

export function getLeagueConfig(code: string): LeagueConfig {
  return LEAGUES.find((l) => l.code === code) ?? LEAGUES[0];
}
