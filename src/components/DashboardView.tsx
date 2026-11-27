"use client";

import React from "react";
import Image from "next/image";
import { TeamWrappedStats, Match } from "@/types/football";
import { SeasonCharts } from "@/components/SeasonCharts";
import { Trophy, Sparkles, Calendar, AlertCircle, Flame, Shield, Target } from "lucide-react";

interface DashboardViewProps {
  stats: TeamWrappedStats;
  matches: Match[];
  onOpenWrapped: () => void;
}

export function DashboardView({ stats, matches, onOpenWrapped }: DashboardViewProps) {
  const teamUpcomingMatches = matches
    .filter(
      (m) =>
        (m.homeTeam?.name === stats.teamName || m.awayTeam?.name === stats.teamName) &&
        m.status !== "FINISHED"
    )
    .slice(0, 4);

  const accent = stats.theme.primary;

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Club Hero Card with Dynamic Club Aura */}
      <div className="relative overflow-hidden rounded-3xl bg-neutral-900/90 border border-neutral-800 p-6 sm:p-8">
        <div
          className="absolute top-0 right-0 -mt-16 -mr-16 w-80 h-80 rounded-full blur-3xl pointer-events-none transition-colors duration-700"
          style={{ backgroundColor: stats.theme.glow }}
        />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex items-center gap-5">
            <div className="relative w-20 h-20 sm:w-24 sm:h-24 p-3 rounded-2xl bg-neutral-950/90 border border-neutral-800 flex items-center justify-center shadow-xl shrink-0">
              <Image
                src={stats.teamCrest}
                alt={stats.teamName}
                width={72}
                height={72}
                className="object-contain max-h-full"
                unoptimized
              />
            </div>

            <div>
              <div className="flex flex-wrap items-center gap-2 mb-1.5">
                {stats.leagueContext.rank && (
                  <span
                    className="text-xs font-black px-2.5 py-0.5 rounded-full border"
                    style={{
                      color: accent,
                      borderColor: `${accent}55`,
                      backgroundColor: `${accent}18`,
                    }}
                  >
                    #{stats.leagueContext.rank} in {stats.leagueName}
                  </span>
                )}
                {stats.leagueContext.attackRank && stats.leagueContext.defenseRank && (
                  <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-neutral-800 text-neutral-300 border border-neutral-700">
                    #{stats.leagueContext.attackRank} Attack • #{stats.leagueContext.defenseRank} Defense
                  </span>
                )}
                <span
                  className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${
                    stats.streaks.currentStreakTone === "win"
                      ? "bg-emerald-500/15 text-emerald-400 border-emerald-500/30"
                      : stats.streaks.currentStreakTone === "loss"
                      ? "bg-rose-500/15 text-rose-400 border-rose-500/30"
                      : "bg-neutral-800 text-neutral-300 border-neutral-700"
                  }`}
                >
                  {stats.streaks.currentStreakLabel}
                </span>
              </div>

              <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
                {stats.teamName}
              </h1>

              {/* Form Guide */}
              <div className="flex items-center gap-2 mt-3">
                <span className="text-xs text-neutral-400 font-medium mr-1">Last 5:</span>
                {stats.recentForm.map((res, i) => (
                  <span
                    key={i}
                    className={`w-6 h-6 rounded-md flex items-center justify-center text-xs font-black shadow-sm ${
                      res === "W"
                        ? "bg-emerald-500 text-neutral-950"
                        : res === "D"
                        ? "bg-amber-500 text-neutral-950"
                        : "bg-rose-500 text-white"
                    }`}
                  >
                    {res}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Archetype & Wrapped Action */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="p-3.5 rounded-2xl bg-neutral-950/80 border border-neutral-800 flex items-center gap-3">
              <div className="text-2xl">{stats.archetype.emoji}</div>
              <div>
                <span className="text-[10px] uppercase font-bold text-neutral-400 tracking-wider">
                  Club Persona
                </span>
                <div className="text-sm font-black text-white">{stats.archetype.title}</div>
                <div className="text-[11px] text-neutral-400">{stats.archetype.subtitle}</div>
              </div>
            </div>

            <button
              onClick={onOpenWrapped}
              className="px-5 py-3.5 rounded-2xl text-neutral-950 font-black text-sm flex items-center justify-center gap-2 shadow-lg hover:brightness-110 active:scale-95 transition cursor-pointer"
              style={{
                background: `linear-gradient(135deg, ${accent}, #10b981)`,
              }}
            >
              <Sparkles className="w-4 h-4" />
              Open Wrapped Reel
            </button>
          </div>
        </div>
      </div>

      {/* 6 High-Signal KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
        <div className="p-4 rounded-2xl bg-neutral-900/80 border border-neutral-800/80 hover:border-neutral-700 transition">
          <span className="text-[11px] font-bold text-cyan-400 uppercase tracking-wider">
            Points / Pace
          </span>
          <div className="text-2xl sm:text-3xl font-black text-white mt-1">{stats.points}</div>
          <span className="text-[11px] text-neutral-400">
            {stats.ppg} PPG • Proj {stats.projectedPoints}
          </span>
        </div>

        <div className="p-4 rounded-2xl bg-neutral-900/80 border border-neutral-800/80 hover:border-neutral-700 transition">
          <span className="text-[11px] font-bold text-emerald-400 uppercase tracking-wider">
            Record ({stats.matchesPlayed} GP)
          </span>
          <div className="text-xl sm:text-2xl font-black text-white mt-1.5">
            {stats.wins}W-{stats.draws}D-{stats.losses}L
          </div>
          <span className="text-[11px] text-emerald-400 font-semibold">{stats.winRate}% win rate</span>
        </div>

        <div className="p-4 rounded-2xl bg-neutral-900/80 border border-neutral-800/80 hover:border-neutral-700 transition">
          <span className="text-[11px] font-bold text-purple-400 uppercase tracking-wider flex items-center gap-1">
            <Target className="w-3 h-3" /> Attack
          </span>
          <div className="text-2xl sm:text-3xl font-black text-white mt-1">{stats.goalsFor}</div>
          <span className="text-[11px] text-neutral-400">
            {stats.avgGoalsScored}/gm • {stats.scoringConsistency}% scored
          </span>
        </div>

        <div className="p-4 rounded-2xl bg-neutral-900/80 border border-neutral-800/80 hover:border-neutral-700 transition">
          <span className="text-[11px] font-bold text-teal-400 uppercase tracking-wider flex items-center gap-1">
            <Shield className="w-3 h-3" /> Shutouts
          </span>
          <div className="text-2xl sm:text-3xl font-black text-white mt-1">{stats.cleanSheets}</div>
          <span className="text-[11px] text-neutral-400">
            {stats.goalsAgainst} GA ({stats.avgGoalsConceded}/gm)
          </span>
        </div>

        <div className="p-4 rounded-2xl bg-neutral-900/80 border border-neutral-800/80 hover:border-neutral-700 transition">
          <span className="text-[11px] font-bold text-amber-400 uppercase tracking-wider flex items-center gap-1">
            <Flame className="w-3 h-3" /> Best Run
          </span>
          <div className="text-2xl sm:text-3xl font-black text-white mt-1">
            {stats.streaks.longestUnbeatenStreak}
          </div>
          <span className="text-[11px] text-neutral-400">
            Unbeaten ({stats.streaks.longestWinStreak}W streak)
          </span>
        </div>

        <div className="p-4 rounded-2xl bg-neutral-900/80 border border-neutral-800/80 hover:border-neutral-700 transition">
          <span className="text-[11px] font-bold text-neutral-400 uppercase tracking-wider">
            Goal Diff
          </span>
          <div
            className={`text-2xl sm:text-3xl font-black mt-1 ${
              stats.goalDifference > 0
                ? "text-emerald-400"
                : stats.goalDifference < 0
                ? "text-rose-400"
                : "text-white"
            }`}
          >
            {stats.goalDifference > 0 ? `+${stats.goalDifference}` : stats.goalDifference}
          </div>
          <span className="text-[11px] text-neutral-400">{stats.pointsPercentage}% max pts</span>
        </div>
      </div>

      {/* Interactive Season Trajectory & Half-by-Half DNA */}
      <SeasonCharts stats={stats} />

      {/* Bottom Grid: Extremes + Home/Away vs Upcoming */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          <h3 className="text-base font-bold text-neutral-200 flex items-center gap-2">
            <Trophy className="w-4 h-4 text-emerald-400" /> Season Extremes & Venue Splits
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-5 rounded-2xl bg-neutral-900/70 border border-emerald-500/30">
              <span className="text-xs font-extrabold uppercase text-emerald-400 tracking-wider">
                Biggest Victory
              </span>
              {stats.biggestWin ? (
                <div className="mt-2">
                  <div className="text-lg font-black text-white">
                    vs {stats.biggestWin.opponent}
                  </div>
                  <div className="text-2xl font-black text-emerald-400 mt-0.5">
                    {stats.biggestWin.scoreline}
                  </div>
                  <p className="text-xs text-neutral-400 mt-1">
                    {stats.biggestWin.venue} • {stats.biggestWin.date}
                  </p>
                </div>
              ) : (
                <p className="text-xs text-neutral-400 mt-2">No wins recorded yet.</p>
              )}
            </div>

            <div className="p-5 rounded-2xl bg-neutral-900/70 border border-rose-500/30">
              <span className="text-xs font-extrabold uppercase text-rose-400 tracking-wider">
                Toughest Defeat
              </span>
              {stats.toughestDefeat ? (
                <div className="mt-2">
                  <div className="text-lg font-black text-white">
                    vs {stats.toughestDefeat.opponent}
                  </div>
                  <div className="text-2xl font-black text-rose-400 mt-0.5">
                    {stats.toughestDefeat.scoreline}
                  </div>
                  <p className="text-xs text-neutral-400 mt-1">
                    {stats.toughestDefeat.venue} • {stats.toughestDefeat.date}
                  </p>
                </div>
              ) : (
                <p className="text-xs text-emerald-400 mt-2 font-semibold">
                  Zero defeats this season! 🛡️
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-4 rounded-2xl bg-neutral-900/70 border border-neutral-800">
              <div className="flex justify-between items-center text-xs mb-2">
                <span className="font-bold text-emerald-400">Home Fortress</span>
                <span className="font-bold text-white">{stats.homePpg} PPG</span>
              </div>
              <div className="text-sm font-bold text-neutral-200">
                {stats.home.wins}W – {stats.home.draws}D – {stats.home.losses}L
              </div>
              <div className="text-[11px] text-neutral-500 mt-1">
                {stats.home.gf} GF / {stats.home.ga} GA • {stats.home.cleanSheets} Clean Sheets
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-neutral-900/70 border border-neutral-800">
              <div className="flex justify-between items-center text-xs mb-2">
                <span className="font-bold text-cyan-400">Away Form</span>
                <span className="font-bold text-white">{stats.awayPpg} PPG</span>
              </div>
              <div className="text-sm font-bold text-neutral-200">
                {stats.away.wins}W – {stats.away.draws}D – {stats.away.losses}L
              </div>
              <div className="text-[11px] text-neutral-500 mt-1">
                {stats.away.gf} GF / {stats.away.ga} GA • {stats.away.cleanSheets} Clean Sheets
              </div>
            </div>
          </div>
        </div>

        {/* Upcoming Fixtures */}
        <div className="p-5 rounded-2xl bg-neutral-900/70 border border-neutral-800 flex flex-col justify-between">
          <div>
            <h3 className="text-base font-bold text-neutral-200 flex items-center gap-2 mb-4">
              <Calendar className="w-4 h-4 text-cyan-400" /> Next Fixtures
            </h3>

            {teamUpcomingMatches.length > 0 ? (
              <div className="space-y-2.5">
                {teamUpcomingMatches.map((m) => {
                  const isHome = m.homeTeam?.name === stats.teamName;
                  const opponent = isHome ? m.awayTeam : m.homeTeam;
                  const dateStr = new Date(m.utcDate).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                  });

                  return (
                    <div
                      key={m.id}
                      className="p-3 rounded-xl bg-neutral-950/80 border border-neutral-800 flex items-center justify-between gap-2"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-7 h-7 relative flex items-center justify-center shrink-0">
                          {opponent?.crest && (
                            <Image
                              src={opponent.crest}
                              alt={opponent.name}
                              width={24}
                              height={24}
                              className="object-contain"
                              unoptimized
                            />
                          )}
                        </div>
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-white truncate">
                            {isHome ? "vs" : "@"} {opponent?.shortName || opponent?.name}
                          </div>
                          <div className="text-[10px] text-neutral-400">
                            MD {m.matchday} • {dateStr}
                          </div>
                        </div>
                      </div>
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-blue-500/15 text-blue-400 border border-blue-500/25 shrink-0">
                        {isHome ? "H" : "A"}
                      </span>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="py-8 text-center text-xs text-neutral-500">
                No upcoming fixtures scheduled.
              </div>
            )}
          </div>

          <div className="mt-4 pt-3 border-t border-neutral-800 text-[11px] text-neutral-500 flex items-center gap-1.5">
            <AlertCircle className="w-3.5 h-3.5 text-neutral-400 shrink-0" />
            Scheduled matches never distort finished stats.
          </div>
        </div>
      </div>
    </div>
  );
}
