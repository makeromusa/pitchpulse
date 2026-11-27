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

export interface SeasonOption {
  year: number;
  label: string;
  shortLabel: string;
}

// Seasons from 2026/27 down to 2015/16
export const SEASONS: SeasonOption[] = Array.from({ length: 12 }, (_, idx) => {
  const year = 2026 - idx;
  return {
    year,
    label: `${year} / ${year + 1}`,
    shortLabel: `${year}/${String(year + 1).slice(-2)}`,
  };
});

export const DEFAULT_LEAGUE_CODE = "BL1";
export const DEFAULT_SEASON_YEAR = 2026;

export function formatSeasonLabel(year: number): string {
  return `${year} / ${year + 1}`;
}
