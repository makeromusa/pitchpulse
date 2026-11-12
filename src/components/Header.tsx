"use client";

import React from "react";
import Image from "next/image";
import { LEAGUES } from "@/lib/constants";
import { Team } from "@/types/football";
import { Sparkles, Trophy, Calendar, BarChart3, Video, Flame } from "lucide-react";

interface HeaderProps {
  currentLeague: string;
  onLeagueChange: (leagueCode: string) => void;
  teams: Team[];
  selectedTeam: Team | null;
  onTeamChange: (team: Team) => void;
  activeTab: "dashboard" | "matches" | "standings" | "scorers" | "highlights";
  onTabChange: (tab: "dashboard" | "matches" | "standings" | "scorers" | "highlights") => void;
  onOpenWrapped: () => void;
  isSupabaseConnected: boolean;
}

export function Header({
  currentLeague,
  onLeagueChange,
  teams,
  selectedTeam,
  onTeamChange,
  activeTab,
  onTabChange,
  onOpenWrapped,
  isSupabaseConnected,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-40 w-full border-b border-neutral-800/80 bg-neutral-950/80 backdrop-blur-xl transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Top bar */}
        <div className="flex items-center justify-between h-16 gap-4">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-400 p-0.5 flex items-center justify-center shadow-lg shadow-emerald-500/20">
              <div className="w-full h-full bg-neutral-950 rounded-[10px] flex items-center justify-center text-xl">
                ⚽
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-lg tracking-tight bg-gradient-to-r from-neutral-100 via-neutral-200 to-neutral-400 bg-clip-text text-transparent">
                  Football Wrapped
                </span>
                <span className="text-[10px] font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded-full bg-neutral-800 text-neutral-400 border border-neutral-700">
                  Pro
                </span>
              </div>
              <p className="text-xs text-neutral-400 hidden sm:block">
                Season Retrospective & Analytics
              </p>
            </div>
          </div>

          {/* Selectors */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* League selector */}
            <select
              value={currentLeague}
              onChange={(e) => onLeagueChange(e.target.value)}
              className="bg-neutral-900 border border-neutral-800 text-neutral-200 text-xs sm:text-sm rounded-lg px-2.5 py-1.5 focus:outline-none focus:ring-2 focus:ring-emerald-500 hover:border-neutral-700 transition"
            >
              {Object.values(LEAGUES).map((l) => (
                <option key={l.code} value={l.code}>
                  {l.flag} {l.name}
                </option>
              ))}
            </select>

            {/* Team selector */}
            <select
              value={selectedTeam?.id || ""}
              onChange={(e) => {
                const team = teams.find((t) => t.id === Number(e.target.value));
                if (team) onTeamChange(team);
              }}
              className="bg-neutral-900 border border-neutral-800 text-neutral-200 text-xs sm:text-sm rounded-lg px-2.5 py-1.5 focus:outline-none focus:ring-2 focus:ring-emerald-500 hover:border-neutral-700 transition max-w-[140px] sm:max-w-[200px] truncate"
            >
              {teams.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>

            {/* Spotify-Wrapped button */}
            <button
              onClick={onOpenWrapped}
              className="relative group overflow-hidden rounded-xl p-[1px] font-semibold text-xs sm:text-sm shadow-lg shadow-emerald-500/25 active:scale-95 transition-all"
            >
              <span className="absolute inset-0 bg-gradient-to-r from-emerald-500 via-teal-400 to-cyan-500 group-hover:opacity-100 transition duration-300"></span>
              <span className="relative flex items-center gap-1.5 px-3 py-1.5 rounded-[11px] bg-neutral-950 group-hover:bg-opacity-80 transition duration-300 text-neutral-100 font-medium">
                <Sparkles className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
                <span className="hidden sm:inline">Launch</span> Wrapped
              </span>
            </button>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center space-x-1 sm:space-x-2 py-2 overflow-x-auto scrollbar-none border-t border-neutral-800/40">
          <button
            onClick={() => onTabChange("dashboard")}
            className={`flex items-center gap-2 px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
              activeTab === "dashboard"
                ? "bg-neutral-800 text-emerald-400 border border-neutral-700"
                : "text-neutral-400 hover:text-neutral-200 hover:bg-neutral-900"
            }`}
          >
            <BarChart3 className="w-3.5 h-3.5" />
            Club Overview
          </button>
          <button
            onClick={() => onTabChange("matches")}
            className={`flex items-center gap-2 px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
              activeTab === "matches"
                ? "bg-neutral-800 text-emerald-400 border border-neutral-700"
                : "text-neutral-400 hover:text-neutral-200 hover:bg-neutral-900"
            }`}
          >
            <Calendar className="w-3.5 h-3.5" />
            Match Center
          </button>
          <button
            onClick={() => onTabChange("standings")}
            className={`flex items-center gap-2 px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
              activeTab === "standings"
                ? "bg-neutral-800 text-emerald-400 border border-neutral-700"
                : "text-neutral-400 hover:text-neutral-200 hover:bg-neutral-900"
            }`}
          >
            <Trophy className="w-3.5 h-3.5" />
            League Table
          </button>
          <button
            onClick={() => onTabChange("scorers")}
            className={`flex items-center gap-2 px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
              activeTab === "scorers"
                ? "bg-neutral-800 text-emerald-400 border border-neutral-700"
                : "text-neutral-400 hover:text-neutral-200 hover:bg-neutral-900"
            }`}
          >
            <Flame className="w-3.5 h-3.5" />
            Top Scorers
          </button>
          <button
            onClick={() => onTabChange("highlights")}
            className={`flex items-center gap-2 px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
              activeTab === "highlights"
                ? "bg-neutral-800 text-emerald-400 border border-neutral-700"
                : "text-neutral-400 hover:text-neutral-200 hover:bg-neutral-900"
            }`}
          >
            <Video className="w-3.5 h-3.5" />
            Highlights
          </button>
        </div>
      </div>
    </header>
  );
}
