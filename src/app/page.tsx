"use client";

import React, { useState, useEffect, useMemo } from "react";
import { Header, AppTab } from "@/components/Header";
import { DashboardView } from "@/components/DashboardView";
import { StandingsTable } from "@/components/StandingsTable";
import { MatchesView } from "@/components/MatchesView";
import { CompareView } from "@/components/CompareView";
import { TopScorersView } from "@/components/TopScorersView";
import { HighlightsView } from "@/components/HighlightsView";
import { WrappedStoryModal } from "@/components/WrappedStoryModal";
import { computeTeamWrapped } from "@/lib/wrapped-engine";
import { LEAGUES, DEFAULT_LEAGUE_CODE, DEFAULT_SEASON_YEAR, formatSeasonLabel } from "@/lib/constants";
import { Team, Match, StandingRow, Scorer } from "@/types/football";

export default function Home() {
  const [leagueCode, setLeagueCode] = useState<string>(DEFAULT_LEAGUE_CODE);
  const [seasonYear, setSeasonYear] = useState<number>(DEFAULT_SEASON_YEAR);
  const [teams, setTeams] = useState<Team[]>([]);
  const [selectedTeam, setSelectedTeam] = useState<Team | null>(null);
  const [matches, setMatches] = useState<Match[]>([]);
  const [standings, setStandings] = useState<StandingRow[]>([]);
  const [scorers, setScorers] = useState<Scorer[]>([]);
  const [activeTab, setActiveTab] = useState<AppTab>("dashboard");
  const [isWrappedOpen, setIsWrappedOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    setLoading(true);

    fetch(`/api/football?league=${leagueCode}&season=${seasonYear}`)
      .then((res) => res.json())
      .then((data) => {
        if (!isMounted) return;
        setStandings(data.standings || []);
        setTeams(data.teams || []);
        setMatches(data.matches || []);
        setScorers(data.scorers || []);

        if (data.teams && data.teams.length > 0) {
          setSelectedTeam((prev) => {
            const found = data.teams.find((t: Team) => t.id === prev?.id);
            return found || data.teams[0];
          });
        }
        setLoading(false);
      })
      .catch((err) => {
        console.error("Error fetching league data:", err);
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [leagueCode, seasonYear]);

  const seasonLabel = formatSeasonLabel(seasonYear);

  const wrappedStats = useMemo(() => {
    if (!selectedTeam) return null;
    const leagueInfo = LEAGUES[leagueCode] || { name: "League", code: leagueCode };
    return computeTeamWrapped(
      selectedTeam.name,
      selectedTeam.crest,
      leagueInfo.name,
      leagueInfo.code,
      matches,
      scorers,
      standings,
      selectedTeam.shortName,
      seasonLabel
    );
  }, [selectedTeam, leagueCode, matches, scorers, standings, seasonLabel]);

  const currentLeagueInfo = LEAGUES[leagueCode] || { name: "Football League", code: leagueCode };

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100 selection:bg-emerald-500 selection:text-neutral-950 flex flex-col justify-between">
      <div>
        <Header
          currentLeague={leagueCode}
          onLeagueChange={setLeagueCode}
          currentSeason={seasonYear}
          onSeasonChange={setSeasonYear}
          teams={teams}
          selectedTeam={selectedTeam}
          onTeamChange={setSelectedTeam}
          activeTab={activeTab}
          onTabChange={setActiveTab}
          onOpenWrapped={() => setIsWrappedOpen(true)}
          clubTheme={wrappedStats?.theme}
        />

        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          {loading ? (
            <div className="space-y-4">
              <div className="h-44 rounded-3xl bg-neutral-900 animate-pulse border border-neutral-800" />
              <div className="grid grid-cols-2 sm:grid-cols-6 gap-4">
                {[1, 2, 3, 4, 5, 6].map((i) => (
                  <div
                    key={i}
                    className="h-24 rounded-2xl bg-neutral-900 animate-pulse border border-neutral-800"
                  />
                ))}
              </div>
              <div className="h-72 rounded-3xl bg-neutral-900 animate-pulse border border-neutral-800" />
            </div>
          ) : (
            <>
              {activeTab === "dashboard" && wrappedStats && (
                <DashboardView
                  stats={wrappedStats}
                  matches={matches}
                  onOpenWrapped={() => setIsWrappedOpen(true)}
                />
              )}

              {activeTab === "matches" && selectedTeam && (
                <MatchesView matches={matches} selectedTeam={selectedTeam} />
              )}

              {activeTab === "standings" && (
                <StandingsTable
                  standings={standings}
                  selectedTeam={selectedTeam}
                  onSelectTeam={setSelectedTeam}
                  leagueName={currentLeagueInfo.name}
                />
              )}

              {activeTab === "compare" && selectedTeam && wrappedStats && (
                <CompareView
                  selectedTeam={selectedTeam}
                  selectedStats={wrappedStats}
                  teams={teams}
                  matches={matches}
                  standings={standings}
                  scorers={scorers}
                  leagueName={currentLeagueInfo.name}
                  leagueCode={leagueCode}
                  seasonLabel={seasonLabel}
                />
              )}

              {activeTab === "scorers" && (
                <TopScorersView scorers={scorers} leagueName={currentLeagueInfo.name} />
              )}

              {activeTab === "highlights" && selectedTeam && (
                <HighlightsView selectedTeam={selectedTeam} seasonYear={seasonYear} />
              )}
            </>
          )}
        </main>
      </div>

      {wrappedStats && (
        <WrappedStoryModal
          stats={wrappedStats}
          isOpen={isWrappedOpen}
          onClose={() => setIsWrappedOpen(false)}
        />
      )}

      <footer className="border-t border-neutral-800/70 bg-neutral-950 mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-8 border-b border-neutral-800/60">
            {/* Brand Column */}
            <div className="md:col-span-5 space-y-3">
              <div className="flex items-center gap-2.5">
                <div className="h-8 w-8 rounded-lg bg-neutral-900 border border-neutral-800 flex items-center justify-center text-sm">
                  ⚽
                </div>
                <span className="font-black text-base tracking-tight text-white">
                  PitchPulse
                </span>
              </div>
              <p className="text-xs text-neutral-400 leading-relaxed max-w-sm">
                Matchday telemetry, league standings, head-to-head club benchmarks, and interactive
                season retrospectives across Europe&apos;s top five divisions.
              </p>
            </div>

            {/* Competitions Column */}
            <div className="md:col-span-3 space-y-3">
              <h4 className="text-[11px] font-bold uppercase tracking-wider text-neutral-300">
                Competitions
              </h4>
              <ul className="space-y-2 text-xs text-neutral-400">
                {Object.values(LEAGUES).map((l) => (
                  <li key={l.code}>
                    <button
                      onClick={() => {
                        setLeagueCode(l.code);
                        window.scrollTo({ top: 0, behavior: "smooth" });
                      }}
                      className={`hover:text-white transition cursor-pointer ${
                        leagueCode === l.code ? "text-emerald-400 font-semibold" : ""
                      }`}
                    >
                      {l.name} ({l.country})
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            {/* Platform Column */}
            <div className="md:col-span-4 space-y-3">
              <h4 className="text-[11px] font-bold uppercase tracking-wider text-neutral-300">
                Analytics Suite
              </h4>
              <div className="grid grid-cols-2 gap-2 text-xs text-neutral-400">
                {(
                  [
                    { id: "dashboard", label: "Club Overview" },
                    { id: "matches", label: "Match Center" },
                    { id: "standings", label: "League Table" },
                    { id: "compare", label: "Head-to-Head" },
                    { id: "scorers", label: "Top Scorers" },
                    { id: "highlights", label: "Highlights" },
                  ] as { id: AppTab; label: string }[]
                ).map((item) => (
                  <button
                    key={item.id}
                    onClick={() => {
                      setActiveTab(item.id);
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                    className="text-left hover:text-white transition cursor-pointer"
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Legal Bar */}
          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-neutral-500">
            <span>© 2026 PitchPulse. All rights reserved.</span>
            <span>Seasons 2015/16 – 2026/27</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
