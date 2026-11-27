import { League } from "@/types/football";

export const LEAGUES: Record<string, League> = {
  BL1: {
    code: "BL1",
    name: "Bundesliga",
    country: "Germany",
    flag: "🇩🇪",
    tier: 1,
    totalMatchdays: 34,
  },
  PL: {
    code: "PL",
    name: "Premier League",
    country: "England",
    flag: "🏴󠁧󠁢󠁥󠁮󠁧󠁿",
    tier: 1,
    totalMatchdays: 38,
  },
  PD: {
    code: "PD",
    name: "La Liga",
    country: "Spain",
    flag: "🇪🇸",
    tier: 1,
    totalMatchdays: 38,
  },
  SA: {
    code: "SA",
    name: "Serie A",
    country: "Italy",
    flag: "🇮🇹",
    tier: 1,
    totalMatchdays: 38,
  },
  FL1: {
    code: "FL1",
    name: "Ligue 1",
    country: "France",
    flag: "🇫🇷",
    tier: 1,
    totalMatchdays: 34,
  },
};

export const DEFAULT_LEAGUE_CODE = "BL1";
