export interface ClubTheme {
  primary: string;
  secondary: string;
  glow: string;
}

const CLUB_THEMES: Record<string, ClubTheme> = {
  // Bundesliga
  "FC Bayern München": { primary: "#DC052D", secondary: "#0066B2", glow: "rgba(220, 5, 45, 0.28)" },
  "Borussia Dortmund": { primary: "#FDE100", secondary: "#111111", glow: "rgba(253, 225, 0, 0.25)" },
  "Bayer 04 Leverkusen": { primary: "#E32221", secondary: "#111111", glow: "rgba(227, 34, 33, 0.26)" },
  "RB Leipzig": { primary: "#DD0741", secondary: "#001F47", glow: "rgba(221, 7, 65, 0.25)" },
  "Eintracht Frankfurt": { primary: "#E1000F", secondary: "#111111", glow: "rgba(225, 0, 15, 0.25)" },
  "VfB Stuttgart": { primary: "#E32219", secondary: "#FFFFFF", glow: "rgba(227, 34, 25, 0.24)" },
  "SV Werder Bremen": { primary: "#1D9053", secondary: "#FFFFFF", glow: "rgba(29, 144, 83, 0.25)" },
  "SC Freiburg": { primary: "#E30613", secondary: "#111111", glow: "rgba(227, 6, 19, 0.24)" },
  // Premier League
  "Liverpool FC": { primary: "#C8102E", secondary: "#00B2A9", glow: "rgba(200, 16, 46, 0.28)" },
  "Arsenal FC": { primary: "#EF0107", secondary: "#063672", glow: "rgba(239, 1, 7, 0.28)" },
  "Manchester City FC": { primary: "#6CABDD", secondary: "#1C2C5B", glow: "rgba(108, 171, 221, 0.28)" },
  "Chelsea FC": { primary: "#034694", secondary: "#DBA111", glow: "rgba(3, 70, 148, 0.30)" },
  "Manchester United FC": { primary: "#DA291C", secondary: "#FBE122", glow: "rgba(218, 41, 28, 0.26)" },
  "Tottenham Hotspur FC": { primary: "#132257", secondary: "#FFFFFF", glow: "rgba(99, 132, 245, 0.25)" },
  "Newcastle United FC": { primary: "#241F20", secondary: "#41B6E6", glow: "rgba(65, 182, 230, 0.25)" },
  "Aston Villa FC": { primary: "#670E36", secondary: "#95BFE5", glow: "rgba(149, 191, 229, 0.25)" },
  // La Liga
  "Real Madrid CF": { primary: "#FEBE10", secondary: "#00529F", glow: "rgba(254, 190, 16, 0.26)" },
  "FC Barcelona": { primary: "#A50044", secondary: "#004D98", glow: "rgba(165, 0, 68, 0.28)" },
  "Club Atlético de Madrid": { primary: "#CB3524", secondary: "#272E61", glow: "rgba(203, 53, 36, 0.26)" },
  "Athletic Club": { primary: "#EE2523", secondary: "#111111", glow: "rgba(238, 37, 35, 0.25)" },
  // Serie A
  "FC Internazionale Milano": { primary: "#010E80", secondary: "#1E88E5", glow: "rgba(30, 136, 229, 0.28)" },
  "SSC Napoli": { primary: "#12A0D7", secondary: "#003C82", glow: "rgba(18, 160, 215, 0.28)" },
  "AC Milan": { primary: "#FB090B", secondary: "#111111", glow: "rgba(251, 9, 11, 0.26)" },
  "Juventus FC": { primary: "#E5E7EB", secondary: "#111111", glow: "rgba(229, 231, 235, 0.20)" },
  // Ligue 1
  "Paris Saint-Germain FC": { primary: "#004170", secondary: "#DA291C", glow: "rgba(218, 41, 28, 0.24)" },
  "Olympique de Marseille": { primary: "#2FAEE0", secondary: "#FFFFFF", glow: "rgba(47, 174, 224, 0.26)" },
  "AS Monaco FC": { primary: "#E1001A", secondary: "#FFFFFF", glow: "rgba(225, 0, 26, 0.25)" },
};

const LEAGUE_DEFAULT_THEMES: Record<string, ClubTheme> = {
  BL1: { primary: "#D20515", secondary: "#F59E0B", glow: "rgba(210, 5, 21, 0.25)" },
  PL: { primary: "#38BDF8", secondary: "#A855F7", glow: "rgba(56, 189, 248, 0.24)" },
  PD: { primary: "#F59E0B", secondary: "#EF4444", glow: "rgba(245, 158, 11, 0.24)" },
  SA: { primary: "#3B82F6", secondary: "#10B981", glow: "rgba(59, 130, 246, 0.25)" },
  FL1: { primary: "#10B981", secondary: "#38BDF8", glow: "rgba(16, 185, 129, 0.24)" },
};

export function getClubTheme(teamName: string, leagueCode: string): ClubTheme {
  if (CLUB_THEMES[teamName]) return CLUB_THEMES[teamName];
  return LEAGUE_DEFAULT_THEMES[leagueCode] || {
    primary: "#10B981",
    secondary: "#06B6D4",
    glow: "rgba(16, 185, 129, 0.24)",
  };
}
