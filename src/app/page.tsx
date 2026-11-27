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
import { LEAGUES, DEFAULT_LEAGUE_CODE } from "@/lib/constants";
import { Team, Match, StandingRow, Scorer } from "@/types/football";
import { Database, ShieldCheck, Cpu } from "lucide-react";

export default function Home() {
  const [leagueCode, setLeagueCode] = useState<string>(DEFAULT_LEAGUE_CODE);
  const [teams, setTeams] = useState<Team[]>([]);
  const [selectedTeam, setSelectedTeam] = useState<Team | null>(null);
  const [matches, setMatches] = useState<Match[]>([]);
  const [standings, setStandings] = useState<StandingRow[]>([]);
  const [scorers, setScorers] = useState<Scorer[]>([]);
  const [dataSource, setDataSource] = useState<string>("loading");
  const [activeTab, setActiveTab] = useState<AppTab>("dashboard");
  const [isWrappedOpen, setIsWrappedOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    setLoading(true);

    fetch(`/api/football?league=${leagueCode}`)
      .then((res) => res.json())
      .then((data) => {
        if (!isMounted) return;
        setStandings(data.standings || []);
        setTeams(data.teams || []);
        setMatches(data.matches || []);
        setScorers(data.scorers || []);
        setDataSource(data.source || "fallback_cache");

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
  }, [leagueCode]);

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
      selectedTeam.shortName
    );
  }, [selectedTeam, leagueCode, matches, scorers, standings]);

  const currentLeagueInfo = LEAGUES[leagueCode] || { name: "Football League", code: leagueCode };

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100 selection:bg-emerald-500 selection:text-neutral-950 flex flex-col justify-between">
      <div>
        <Header
          currentLeague={leagueCode}
          onLeagueChange={setLeagueCode}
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
                />
              )}

              {activeTab === "scorers" && (
                <TopScorersView scorers={scorers} leagueName={currentLeagueInfo.name} />
              )}

              {activeTab === "highlights" && selectedTeam && (
                <HighlightsView selectedTeam={selectedTeam} />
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

      <footer className="border-t border-neutral-800/60 bg-neutral-950/80 mt-12 py-6 px-4">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-neutral-400">
          <div className="flex flex-wrap items-center gap-4">
            <span className="flex items-center gap-1.5 text-neutral-300 font-semibold">
              <Cpu className="w-3.5 h-3.5 text-emerald-400" /> Next.js 16 App Router
            </span>
            <span className="flex items-center gap-1.5">
              <Database className="w-3.5 h-3.5 text-cyan-400" />
              {dataSource === "live_api"
                ? "Live Football-Data API"
                : dataSource === "supabase_cache"
                ? "Supabase Cache Active"
                : "Offline / Demo Dataset"}
            </span>
            <span className="flex items-center gap-1.5 hidden md:flex">
              <ShieldCheck className="w-3.5 h-3.5 text-blue-400" /> Rate-Limit Shield
            </span>
          </div>

          <div className="text-center sm:text-right">
            <span>Built by </span>
            <a
              href="https://makeromusa.me"
              target="_blank"
              rel="noreferrer"
              className="text-neutral-200 font-bold hover:text-emerald-400 transition"
            >
              Asman Makero Musa
            </a>
            <span className="text-neutral-600"> • </span>
            <span className="text-neutral-400">Vercel Ready</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
