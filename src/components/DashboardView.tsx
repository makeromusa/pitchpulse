"use client";

import React from "react";
import Image from "next/image";
import { TeamWrappedStats, Match } from "@/types/football";
import { Trophy, Shield, Swords, Sparkles, TrendingUp, Calendar, AlertCircle } from "lucide-react";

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
    .slice(0, 3);

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Club Hero Card */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-neutral-900 via-neutral-900/90 to-neutral-950 border border-neutral-800 p-6 sm:p-8">
        <div className="absolute top-0 right-0 -mt-12 -mr-12 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-5">
            <div className="relative w-20 h-20 sm:w-24 sm:h-24 p-3 rounded-2xl bg-neutral-950/80 border border-neutral-800 flex items-center justify-center shadow-xl">
              <Image
                src={stats.teamCrest}
                alt={stats.teamName}
                width={70}
                height={70}
                className="object-contain max-h-full"
                unoptimized
              />
            </div>
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                  {stats.leagueName}
                </span>
                <span className="text-xs text-neutral-400 font-medium">
                  {stats.seasonLabel}
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
                {stats.teamName}
              </h1>

              {/* Form Guide */}
              <div className="flex items-center gap-2 mt-3">
                <span className="text-xs text-neutral-400 font-medium mr-1">Recent Form:</span>
                {stats.recentForm.map((res, i) => (
                  <span
                    key={i}
                    className={`w-6 h-6 rounded-md flex items-center justify-center text-xs font-extrabold shadow-sm ${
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
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
            <div className="p-3 rounded-2xl bg-neutral-950/70 border border-neutral-800 flex items-center gap-3">
              <div className="text-2xl">{stats.archetype.emoji}</div>
              <div>
                <span className="text-[10px] uppercase font-bold text-neutral-400 tracking-wider">
                  Season Identity
                </span>
                <div className="text-sm font-extrabold text-neutral-100">
                  {stats.archetype.title}
                </div>
              </div>
            </div>

            <button
              onClick={onOpenWrapped}
              className="w-full sm:w-auto px-5 py-3 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-400 text-neutral-950 font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20 hover:brightness-110 active:scale-95 transition"
            >
              <Sparkles className="w-4 h-4" />
              Open Wrapped Reel
            </button>
          </div>
        </div>
      </div>

      {/* 6 Key Stat Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
        <div className="p-4 rounded-2xl bg-neutral-900/80 border border-neutral-800/80 hover:border-neutral-700 transition">
          <span className="text-xs font-medium text-neutral-400 uppercase tracking-wider">
            Matches
          </span>
          <div className="text-2xl sm:text-3xl font-black text-white mt-1">
            {stats.matchesPlayed}
          </div>
          <span className="text-[11px] text-neutral-500">Official games</span>
        </div>

        <div className="p-4 rounded-2xl bg-neutral-900/80 border border-neutral-800/80 hover:border-neutral-700 transition">
          <span className="text-xs font-medium text-emerald-400 uppercase tracking-wider">
            Wins
          </span>
          <div className="text-2xl sm:text-3xl font-black text-emerald-400 mt-1">
            {stats.wins}
          </div>
          <span className="text-[11px] text-neutral-400">{stats.winRate}% win rate</span>
        </div>

        <div className="p-4 rounded-2xl bg-neutral-900/80 border border-neutral-800/80 hover:border-neutral-700 transition">
          <span className="text-xs font-medium text-amber-400 uppercase tracking-wider">
            Draws
          </span>
          <div className="text-2xl sm:text-3xl font-black text-amber-400 mt-1">
            {stats.draws}
          </div>
          <span className="text-[11px] text-neutral-400">
            {stats.matchesPlayed > 0 ? Math.round((stats.draws / stats.matchesPlayed) * 100) : 0}% draw rate
          </span>
        </div>

        <div className="p-4 rounded-2xl bg-neutral-900/80 border border-neutral-800/80 hover:border-neutral-700 transition">
          <span className="text-xs font-medium text-rose-400 uppercase tracking-wider">
            Losses
          </span>
          <div className="text-2xl sm:text-3xl font-black text-rose-400 mt-1">
            {stats.losses}
          </div>
          <span className="text-[11px] text-neutral-400">
            {stats.matchesPlayed > 0 ? Math.round((stats.losses / stats.matchesPlayed) * 100) : 0}% loss rate
          </span>
        </div>

        <div className="p-4 rounded-2xl bg-neutral-900/80 border border-neutral-800/80 hover:border-neutral-700 transition">
          <span className="text-xs font-medium text-cyan-400 uppercase tracking-wider">
            Points
          </span>
          <div className="text-2xl sm:text-3xl font-black text-cyan-400 mt-1">
            {stats.points}
          </div>
          <span className="text-[11px] text-neutral-400">{stats.pointsPercentage}% max pts</span>
        </div>

        <div className="p-4 rounded-2xl bg-neutral-900/80 border border-neutral-800/80 hover:border-neutral-700 transition">
          <span className="text-xs font-medium text-purple-400 uppercase tracking-wider">
            Goals Scored
          </span>
          <div className="text-2xl sm:text-3xl font-black text-purple-400 mt-1">
            {stats.goalsFor}
          </div>
          <span className="text-[11px] text-neutral-400">{stats.avgGoalsScored} / game</span>
        </div>
      </div>

      {/* Grid: Story Highlights & Upcoming Fixtures */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Biggest Win vs Worst Loss */}
        <div className="lg:col-span-2 space-y-4">
          <h3 className="text-base font-bold text-neutral-200 flex items-center gap-2">
            <Trophy className="w-4 h-4 text-emerald-400" /> Season Extremes
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* High */}
            <div className="p-5 rounded-2xl bg-neutral-900/70 border border-emerald-500/30 relative overflow-hidden">
              <span className="text-xs font-extrabold uppercase text-emerald-400 tracking-wider">
                Biggest Victory
              </span>
              {stats.biggestWin ? (
                <div className="mt-2">
                  <div className="text-xl font-black text-white">
                    vs {stats.biggestWin.opponent}
                  </div>
                  <div className="text-2xl font-black text-emerald-400 mt-1">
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

            {/* Low */}
            <div className="p-5 rounded-2xl bg-neutral-900/70 border border-rose-500/30 relative overflow-hidden">
              <span className="text-xs font-extrabold uppercase text-rose-400 tracking-wider">
                Toughest Defeat
              </span>
              {stats.toughestDefeat ? (
                <div className="mt-2">
                  <div className="text-xl font-black text-white">
                    vs {stats.toughestDefeat.opponent}
                  </div>
                  <div className="text-2xl font-black text-rose-400 mt-1">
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

          {/* Home vs Away breakdown */}
          <div className="p-5 rounded-2xl bg-neutral-900/70 border border-neutral-800">
            <h4 className="text-sm font-bold text-neutral-300 mb-4">
              Home vs Away Record Breakdown
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-3 rounded-xl bg-neutral-950/70 border border-neutral-800">
                <div className="flex justify-between items-center text-xs mb-2">
                  <span className="font-bold text-emerald-400">Home Turf</span>
                  <span className="text-neutral-400">{stats.home.points} pts</span>
                </div>
                <div className="text-xs text-neutral-300">
                  {stats.home.wins} Wins • {stats.home.draws} Draws • {stats.home.losses} Losses
                </div>
                <div className="text-[11px] text-neutral-500 mt-1">
                  {stats.home.gf} Scored / {stats.home.ga} Conceded
                </div>
              </div>

              <div className="p-3 rounded-xl bg-neutral-950/70 border border-neutral-800">
                <div className="flex justify-between items-center text-xs mb-2">
                  <span className="font-bold text-cyan-400">On The Road</span>
                  <span className="text-neutral-400">{stats.away.points} pts</span>
                </div>
                <div className="text-xs text-neutral-300">
                  {stats.away.wins} Wins • {stats.away.draws} Draws • {stats.away.losses} Losses
                </div>
                <div className="text-[11px] text-neutral-500 mt-1">
                  {stats.away.gf} Scored / {stats.away.ga} Conceded
                </div>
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
              <div className="space-y-3">
                {teamUpcomingMatches.map((m) => {
                  const isHome = m.homeTeam?.name === stats.teamName;
                  const opponent = isHome ? m.awayTeam : m.homeTeam;
                  const dateStr = new Date(m.utcDate).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  });

                  return (
                    <div
                      key={m.id}
                      className="p-3 rounded-xl bg-neutral-950/80 border border-neutral-800 flex items-center justify-between"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-7 h-7 relative flex items-center justify-center">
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
                        <div>
                          <div className="text-xs font-bold text-white">
                            vs {opponent?.name}
                          </div>
                          <div className="text-[10px] text-neutral-400">
                            {isHome ? "Home" : "Away"} • {dateStr}
                          </div>
                        </div>
                      </div>
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-blue-500/20 text-blue-400 border border-blue-500/30">
                        Upcoming
                      </span>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="py-8 text-center text-xs text-neutral-500">
                No upcoming fixtures scheduled for this season.
              </div>
            )}
          </div>

          <div className="mt-4 pt-4 border-t border-neutral-800 text-[11px] text-neutral-500 flex items-center gap-1.5">
            <AlertCircle className="w-3.5 h-3.5 text-neutral-400" />
            Unplayed matches are strictly separated from finished stats.
          </div>
        </div>
      </div>
    </div>
  );
}
