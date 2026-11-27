"use client";

import React, { useState, useMemo, useEffect } from "react";
import Image from "next/image";
import { Team, Match, StandingRow, Scorer, TeamWrappedStats } from "@/types/football";
import { computeTeamWrapped } from "@/lib/wrapped-engine";
import { Swords, ArrowLeftRight, Calendar } from "lucide-react";

interface CompareViewProps {
  selectedTeam: Team;
  selectedStats: TeamWrappedStats;
  teams: Team[];
  matches: Match[];
  standings: StandingRow[];
  scorers: Scorer[];
  leagueName: string;
  leagueCode: string;
  seasonLabel: string;
}

export function CompareView({
  selectedTeam,
  selectedStats,
  teams,
  matches,
  standings,
  scorers,
  leagueName,
  leagueCode,
  seasonLabel,
}: CompareViewProps) {
  const rivals = useMemo(
    () => teams.filter((t) => t.id !== selectedTeam.id),
    [teams, selectedTeam.id]
  );

  const [rivalId, setRivalId] = useState<number>(rivals[0]?.id ?? 0);

  useEffect(() => {
    if (rivals.length > 0 && !rivals.some((r) => r.id === rivalId)) {
      setRivalId(rivals[0].id);
    }
  }, [rivals, rivalId]);

  const rivalTeam = rivals.find((t) => t.id === rivalId) || rivals[0];

  const rivalStats = useMemo(() => {
    if (!rivalTeam) return null;
    return computeTeamWrapped(
      rivalTeam.name,
      rivalTeam.crest,
      leagueName,
      leagueCode,
      matches,
      scorers,
      standings,
      rivalTeam.shortName,
      seasonLabel
    );
  }, [rivalTeam, leagueName, leagueCode, matches, scorers, standings, seasonLabel]);

  const h2hMatches = useMemo(() => {
    if (!rivalTeam) return [];
    return matches.filter(
      (m) =>
        (m.homeTeam?.name === selectedTeam.name && m.awayTeam?.name === rivalTeam.name) ||
        (m.homeTeam?.name === rivalTeam.name && m.awayTeam?.name === selectedTeam.name)
    );
  }, [matches, selectedTeam.name, rivalTeam]);

  if (!rivalTeam || !rivalStats) {
    return (
      <div className="p-8 text-center text-sm text-neutral-400">
        Not enough clubs loaded to compare.
      </div>
    );
  }

  const metrics = [
    {
      label: "Points Per Game (PPG)",
      left: selectedStats.ppg,
      right: rivalStats.ppg,
      format: (v: number) => v.toFixed(2),
      higherIsBetter: true,
    },
    {
      label: "Win Rate",
      left: selectedStats.winRate,
      right: rivalStats.winRate,
      format: (v: number) => `${v}%`,
      higherIsBetter: true,
    },
    {
      label: "Goals Scored / Game",
      left: selectedStats.avgGoalsScored,
      right: rivalStats.avgGoalsScored,
      format: (v: number) => v.toFixed(2),
      higherIsBetter: true,
    },
    {
      label: "Goals Conceded / Game",
      left: selectedStats.avgGoalsConceded,
      right: rivalStats.avgGoalsConceded,
      format: (v: number) => v.toFixed(2),
      higherIsBetter: false,
    },
    {
      label: "Clean Sheets",
      left: selectedStats.cleanSheets,
      right: rivalStats.cleanSheets,
      format: (v: number) => `${v}`,
      higherIsBetter: true,
    },
    {
      label: "Longest Unbeaten Run",
      left: selectedStats.streaks.longestUnbeatenStreak,
      right: rivalStats.streaks.longestUnbeatenStreak,
      format: (v: number) => `${v} gms`,
      higherIsBetter: true,
    },
    {
      label: "Projected Season Finish",
      left: selectedStats.projectedPoints,
      right: rivalStats.projectedPoints,
      format: (v: number) => `${v} pts`,
      higherIsBetter: true,
    },
  ];

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header & Rival Selector */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-black text-white tracking-tight flex items-center gap-2">
            <Swords className="w-5 h-5 text-emerald-400" /> Head-to-Head & Club Comparison
          </h2>
          <p className="text-xs text-neutral-400">
            Benchmark {selectedTeam.shortName || selectedTeam.name} against any {leagueName} rival
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs text-neutral-400">Compare vs:</span>
          <select
            value={rivalTeam.id}
            onChange={(e) => setRivalId(Number(e.target.value))}
            className="bg-neutral-900 border border-neutral-800 text-neutral-100 text-xs sm:text-sm rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          >
            {rivals.map((r) => (
              <option key={r.id} value={r.id}>
                {r.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Matchup Banner */}
      <div className="grid grid-cols-11 items-center gap-2 p-5 sm:p-6 rounded-3xl bg-neutral-900/80 border border-neutral-800">
        {/* Left Club */}
        <div className="col-span-5 flex flex-col sm:flex-row items-center gap-3 text-center sm:text-left">
          <div className="w-14 h-14 p-2 rounded-2xl bg-neutral-950 border border-neutral-800 flex items-center justify-center shrink-0">
            <Image
              src={selectedTeam.crest}
              alt={selectedTeam.name}
              width={44}
              height={44}
              className="object-contain"
              unoptimized
            />
          </div>
          <div className="min-w-0">
            <div className="text-sm sm:text-lg font-black text-white truncate">
              {selectedTeam.shortName || selectedTeam.name}
            </div>
            <div className="text-xs text-neutral-400">
              {selectedStats.leagueContext.rank ? `#${selectedStats.leagueContext.rank} • ` : ""}
              {selectedStats.points} pts
            </div>
          </div>
        </div>

        {/* VS */}
        <div className="col-span-1 flex justify-center">
          <div className="w-9 h-9 rounded-full bg-neutral-950 border border-neutral-800 flex items-center justify-center text-neutral-400">
            <ArrowLeftRight className="w-4 h-4" />
          </div>
        </div>

        {/* Right Club */}
        <div className="col-span-5 flex flex-col sm:flex-row-reverse items-center gap-3 text-center sm:text-right">
          <div className="w-14 h-14 p-2 rounded-2xl bg-neutral-950 border border-neutral-800 flex items-center justify-center shrink-0">
            <Image
              src={rivalTeam.crest}
              alt={rivalTeam.name}
              width={44}
              height={44}
              className="object-contain"
              unoptimized
            />
          </div>
          <div className="min-w-0">
            <div className="text-sm sm:text-lg font-black text-white truncate">
              {rivalTeam.shortName || rivalTeam.name}
            </div>
            <div className="text-xs text-neutral-400">
              {rivalStats.leagueContext.rank ? `#${rivalStats.leagueContext.rank} • ` : ""}
              {rivalStats.points} pts
            </div>
          </div>
        </div>
      </div>

      {/* Stat Comparison Bars */}
      <div className="p-5 sm:p-6 rounded-3xl bg-neutral-900/70 border border-neutral-800 space-y-4">
        {metrics.map((m) => {
          const leftWins = m.higherIsBetter ? m.left > m.right : m.left < m.right;
          const rightWins = m.higherIsBetter ? m.right > m.left : m.right < m.left;
          const total = Math.max(0.01, m.left + m.right);
          const leftPct = Math.round((m.left / total) * 100);
          const rightPct = 100 - leftPct;

          return (
            <div key={m.label} className="space-y-1.5">
              <div className="flex items-center justify-between text-xs sm:text-sm">
                <span
                  className={`font-black ${
                    leftWins ? "text-emerald-400" : "text-neutral-300"
                  }`}
                >
                  {m.format(m.left)}
                </span>
                <span className="text-xs font-medium text-neutral-400">{m.label}</span>
                <span
                  className={`font-black ${
                    rightWins ? "text-cyan-400" : "text-neutral-300"
                  }`}
                >
                  {m.format(m.right)}
                </span>
              </div>

              <div className="h-2 w-full rounded-full bg-neutral-950 overflow-hidden flex gap-0.5">
                <div
                  className="h-full rounded-l-full transition-all duration-500"
                  style={{
                    width: `${leftPct}%`,
                    backgroundColor: leftWins ? selectedStats.theme.primary : "#404040",
                  }}
                />
                <div
                  className="h-full rounded-r-full transition-all duration-500"
                  style={{
                    width: `${rightPct}%`,
                    backgroundColor: rightWins ? rivalStats.theme.primary : "#262626",
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* Direct Head-to-Head Fixtures */}
      <div className="p-5 sm:p-6 rounded-3xl bg-neutral-900/70 border border-neutral-800">
        <h3 className="text-sm font-bold text-white flex items-center gap-2 mb-4">
          <Calendar className="w-4 h-4 text-emerald-400" /> This Season&apos;s Head-to-Head Meetings
        </h3>

        {h2hMatches.length === 0 ? (
          <p className="text-xs text-neutral-500">No league meetings recorded between these two clubs.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {h2hMatches.map((m) => {
              const finished = m.status === "FINISHED";
              const dateStr = new Date(m.utcDate).toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
                year: "numeric",
              });

              return (
                <div
                  key={m.id}
                  className="p-4 rounded-2xl bg-neutral-950/80 border border-neutral-800 flex items-center justify-between gap-3"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="text-[11px] text-neutral-400">
                      Matchday {m.matchday} • {dateStr}
                    </div>
                    <div className="text-xs sm:text-sm font-bold text-white truncate">
                      {m.homeTeam.shortName || m.homeTeam.name} vs{" "}
                      {m.awayTeam.shortName || m.awayTeam.name}
                    </div>
                  </div>
                  <div className="shrink-0">
                    {finished ? (
                      <span className="px-3 py-1.5 rounded-xl bg-neutral-900 border border-neutral-700 font-black text-sm text-white">
                        {m.score.fullTime.home} – {m.score.fullTime.away}
                      </span>
                    ) : (
                      <span className="px-2.5 py-1 rounded-lg bg-blue-500/10 text-blue-400 border border-blue-500/20 text-[11px] font-semibold">
                        Upcoming
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
