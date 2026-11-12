"use client";

import React, { useState } from "react";
import Image from "next/image";
import { Match, Team } from "@/types/football";
import { Calendar, Filter, CheckCircle2, Clock } from "lucide-react";

interface MatchesViewProps {
  matches: Match[];
  selectedTeam: Team;
}

export function MatchesView({ matches, selectedTeam }: MatchesViewProps) {
  const [filter, setFilter] = useState<"all" | "finished" | "scheduled">("all");

  const clubMatches = matches.filter(
    (m) =>
      m.homeTeam?.name === selectedTeam.name || m.awayTeam?.name === selectedTeam.name
  );

  const filteredMatches = clubMatches.filter((m) => {
    if (filter === "finished") return m.status === "FINISHED";
    if (filter === "scheduled") return m.status !== "FINISHED";
    return true;
  });

  return (
    <div className="space-y-4 animate-in fade-in duration-300">
      {/* Header & Filter Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-black text-white tracking-tight">
            {selectedTeam.name} Matches
          </h2>
          <p className="text-xs text-neutral-400">
            Season match schedule, full-time results, and fixture dates
          </p>
        </div>

        <div className="flex items-center gap-1.5 p-1 rounded-xl bg-neutral-900 border border-neutral-800 self-start sm:self-auto">
          <button
            onClick={() => setFilter("all")}
            className={`px-3 py-1 rounded-lg text-xs font-semibold transition ${
              filter === "all"
                ? "bg-neutral-800 text-emerald-400"
                : "text-neutral-400 hover:text-white"
            }`}
          >
            All ({clubMatches.length})
          </button>
          <button
            onClick={() => setFilter("finished")}
            className={`px-3 py-1 rounded-lg text-xs font-semibold transition ${
              filter === "finished"
                ? "bg-neutral-800 text-emerald-400"
                : "text-neutral-400 hover:text-white"
            }`}
          >
            Played ({clubMatches.filter((m) => m.status === "FINISHED").length})
          </button>
          <button
            onClick={() => setFilter("scheduled")}
            className={`px-3 py-1 rounded-lg text-xs font-semibold transition ${
              filter === "scheduled"
                ? "bg-neutral-800 text-emerald-400"
                : "text-neutral-400 hover:text-white"
            }`}
          >
            Upcoming ({clubMatches.filter((m) => m.status !== "FINISHED").length})
          </button>
        </div>
      </div>

      {/* Match cards grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {filteredMatches.map((m) => {
          const isHome = m.homeTeam?.name === selectedTeam.name;
          const isFinished = m.status === "FINISHED";
          const hg = m.score?.fullTime?.home ?? 0;
          const ag = m.score?.fullTime?.away ?? 0;

          let resultTag: { label: string; color: string } | null = null;

          if (isFinished) {
            const teamGoals = isHome ? hg : ag;
            const oppGoals = isHome ? ag : hg;
            if (teamGoals > oppGoals) {
              resultTag = { label: "WIN", color: "bg-emerald-500/20 text-emerald-400 border-emerald-500/30" };
            } else if (teamGoals === oppGoals) {
              resultTag = { label: "DRAW", color: "bg-amber-500/20 text-amber-400 border-amber-500/30" };
            } else {
              resultTag = { label: "LOSS", color: "bg-rose-500/20 text-rose-400 border-rose-500/30" };
            }
          }

          const matchDate = new Date(m.utcDate).toLocaleDateString("en-US", {
            weekday: "short",
            month: "short",
            day: "numeric",
          });

          return (
            <div
              key={m.id}
              className={`p-4 rounded-2xl bg-neutral-900/70 border transition ${
                isFinished ? "border-neutral-800/80 hover:border-neutral-700" : "border-neutral-800 bg-neutral-950/40"
              }`}
            >
              <div className="flex items-center justify-between text-[11px] text-neutral-400 mb-3">
                <span className="font-semibold text-neutral-300">
                  Matchday {m.matchday} • {matchDate}
                </span>
                {resultTag ? (
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold border ${resultTag.color}`}
                  >
                    {resultTag.label}
                  </span>
                ) : (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-blue-500/10 text-blue-400 border border-blue-500/20 flex items-center gap-1">
                    <Clock className="w-3 h-3" /> Scheduled
                  </span>
                )}
              </div>

              {/* Scoreline and Teams */}
              <div className="space-y-2">
                {/* Home Team */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-6 h-6 relative flex items-center justify-center">
                      {m.homeTeam?.crest && (
                        <Image
                          src={m.homeTeam.crest}
                          alt={m.homeTeam.name}
                          width={20}
                          height={20}
                          className="object-contain"
                          unoptimized
                        />
                      )}
                    </div>
                    <span
                      className={`text-sm ${
                        m.homeTeam?.name === selectedTeam.name
                          ? "font-extrabold text-white"
                          : "font-medium text-neutral-300"
                      }`}
                    >
                      {m.homeTeam?.name}
                    </span>
                  </div>
                  <span className="text-base font-black text-white">
                    {isFinished ? hg : "-"}
                  </span>
                </div>

                {/* Away Team */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-6 h-6 relative flex items-center justify-center">
                      {m.awayTeam?.crest && (
                        <Image
                          src={m.awayTeam.crest}
                          alt={m.awayTeam.name}
                          width={20}
                          height={20}
                          className="object-contain"
                          unoptimized
                        />
                      )}
                    </div>
                    <span
                      className={`text-sm ${
                        m.awayTeam?.name === selectedTeam.name
                          ? "font-extrabold text-white"
                          : "font-medium text-neutral-300"
                      }`}
                    >
                      {m.awayTeam?.name}
                    </span>
                  </div>
                  <span className="text-base font-black text-white">
                    {isFinished ? ag : "-"}
                  </span>
                </div>
              </div>

              <div className="mt-3 pt-2.5 border-t border-neutral-800/60 flex items-center justify-between text-[11px] text-neutral-500">
                <span>{isHome ? "Home Game" : "Away Game"}</span>
                <span>{isFinished ? "Full Time" : "Upcoming Kickoff"}</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
