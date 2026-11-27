"use client";

import React, { useState, useRef, useEffect } from "react";
import Image from "next/image";
import { motion } from "motion/react";
import { LEAGUES, SEASONS } from "@/lib/constants";
import { Team } from "@/types/football";
import { ClubTheme } from "@/lib/club-themes";
import {
  Sparkles,
  Trophy,
  Calendar,
  BarChart3,
  Video,
  Flame,
  Swords,
  ChevronDown,
  Search,
} from "lucide-react";

export type AppTab = "dashboard" | "matches" | "standings" | "compare" | "scorers" | "highlights";

interface HeaderProps {
  currentLeague: string;
  onLeagueChange: (leagueCode: string) => void;
  currentSeason: number;
  onSeasonChange: (seasonYear: number) => void;
  teams: Team[];
  selectedTeam: Team | null;
  onTeamChange: (team: Team) => void;
  activeTab: AppTab;
  onTabChange: (tab: AppTab) => void;
  onOpenWrapped: () => void;
  clubTheme?: ClubTheme;
}

const TABS: { id: AppTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: "dashboard", label: "Club Overview", icon: BarChart3 },
  { id: "matches", label: "Match Center", icon: Calendar },
  { id: "standings", label: "League Table", icon: Trophy },
  { id: "compare", label: "Head-to-Head", icon: Swords },
  { id: "scorers", label: "Top Scorers", icon: Flame },
  { id: "highlights", label: "Highlights", icon: Video },
];

export function Header({
  currentLeague,
  onLeagueChange,
  currentSeason,
  onSeasonChange,
  teams,
  selectedTeam,
  onTeamChange,
  activeTab,
  onTabChange,
  onOpenWrapped,
  clubTheme,
}: HeaderProps) {
  const [teamMenuOpen, setTeamMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setTeamMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const filteredTeams = teams.filter(
    (t) =>
      t.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.tla?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const accent = clubTheme?.primary || "#10b981";

  return (
    <header className="sticky top-0 z-40 w-full border-b border-neutral-800/80 bg-neutral-950/85 backdrop-blur-xl transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Top bar */}
        <div className="flex items-center justify-between h-16 gap-3">
          {/* Brand */}
          <div className="flex items-center gap-3 shrink-0">
            <div
              className="h-10 w-10 rounded-xl p-0.5 flex items-center justify-center shadow-lg transition-colors duration-500"
              style={{
                background: `linear-gradient(135deg, ${accent}, #06b6d4)`,
                boxShadow: `0 6px 20px -4px ${clubTheme?.glow || "rgba(16,185,129,0.25)"}`,
              }}
            >
              <div className="w-full h-full bg-neutral-950 rounded-[10px] flex items-center justify-center text-lg">
                ⚽
              </div>
            </div>
            <div className="hidden sm:block">
              <div className="flex items-center gap-2">
                <span className="font-black text-base lg:text-lg tracking-tight text-white">
                  PitchPulse
                </span>
              </div>
              <p className="text-[11px] text-neutral-400">
                European Football Intelligence
              </p>
            </div>
          </div>

          {/* Controls */}
          <div className="flex items-center gap-2 sm:gap-2.5">
            {/* Season selector */}
            <select
              value={currentSeason}
              onChange={(e) => onSeasonChange(Number(e.target.value))}
              aria-label="Select Season"
              className="bg-neutral-900 border border-neutral-800 text-neutral-200 text-xs sm:text-sm rounded-xl px-2.5 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500 hover:border-neutral-700 transition cursor-pointer font-semibold"
            >
              {SEASONS.map((s) => (
                <option key={s.year} value={s.year}>
                  {s.shortLabel}
                </option>
              ))}
            </select>

            {/* League selector */}
            <select
              value={currentLeague}
              onChange={(e) => onLeagueChange(e.target.value)}
              className="bg-neutral-900 border border-neutral-800 text-neutral-200 text-xs sm:text-sm rounded-xl px-2.5 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500 hover:border-neutral-700 transition cursor-pointer"
            >
              {Object.values(LEAGUES).map((l) => (
                <option key={l.code} value={l.code}>
                  {l.flag} {l.name}
                </option>
              ))}
            </select>

            {/* Searchable Club Switcher Popover */}
            <div className="relative" ref={dropdownRef}>
              <button
                onClick={() => setTeamMenuOpen((o) => !o)}
                className="flex items-center gap-2 bg-neutral-900 border border-neutral-800 hover:border-neutral-700 text-neutral-100 text-xs sm:text-sm rounded-xl px-2.5 py-1.5 transition max-w-[165px] sm:max-w-[220px]"
              >
                {selectedTeam?.crest && (
                  <Image
                    src={selectedTeam.crest}
                    alt={selectedTeam.name}
                    width={18}
                    height={18}
                    className="object-contain shrink-0"
                    unoptimized
                  />
                )}
                <span className="truncate font-semibold">
                  {selectedTeam?.shortName || selectedTeam?.name || "Select Club"}
                </span>
                <ChevronDown className="w-3.5 h-3.5 text-neutral-400 shrink-0" />
              </button>

              {teamMenuOpen && (
                <div className="absolute right-0 mt-2 w-64 sm:w-72 rounded-2xl bg-neutral-950 border border-neutral-800 shadow-2xl overflow-hidden z-50">
                  <div className="p-2 border-b border-neutral-800 flex items-center gap-2 bg-neutral-900/60">
                    <Search className="w-3.5 h-3.5 text-neutral-400 ml-1" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search club..."
                      autoFocus
                      className="w-full bg-transparent text-xs text-white placeholder-neutral-500 focus:outline-none py-1"
                    />
                  </div>
                  <div className="max-h-72 overflow-y-auto p-1.5 space-y-0.5">
                    {filteredTeams.map((t) => {
                      const active = t.id === selectedTeam?.id;
                      return (
                        <button
                          key={t.id}
                          onClick={() => {
                            onTeamChange(t);
                            setTeamMenuOpen(false);
                            setSearchQuery("");
                          }}
                          className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-left text-xs transition ${
                            active
                              ? "bg-neutral-800 text-white font-bold"
                              : "text-neutral-300 hover:bg-neutral-900 hover:text-white"
                          }`}
                        >
                          <Image
                            src={t.crest}
                            alt={t.name}
                            width={18}
                            height={18}
                            className="object-contain shrink-0"
                            unoptimized
                          />
                          <span className="truncate flex-1">{t.name}</span>
                          <span className="text-[10px] text-neutral-500 font-mono">{t.tla}</span>
                        </button>
                      );
                    })}
                    {filteredTeams.length === 0 && (
                      <div className="py-4 text-center text-xs text-neutral-500">No clubs match</div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Wrapped Trigger */}
            <button
              onClick={onOpenWrapped}
              className="relative group overflow-hidden rounded-xl p-[1px] font-semibold text-xs sm:text-sm shadow-lg active:scale-95 transition-all shrink-0"
              style={{
                boxShadow: `0 6px 20px -4px ${clubTheme?.glow || "rgba(16,185,129,0.25)"}`,
              }}
            >
              <span
                className="absolute inset-0 transition duration-300"
                style={{
                  background: `linear-gradient(90deg, ${accent}, #06b6d4)`,
                }}
              />
              <span className="relative flex items-center gap-1.5 px-3 py-1.5 rounded-[11px] bg-neutral-950 group-hover:bg-opacity-80 transition duration-300 text-neutral-100 font-bold">
                <Sparkles className="w-3.5 h-3.5 animate-pulse" style={{ color: accent }} />
                <span>Season Wrapped</span>
              </span>
            </button>
          </div>
        </div>

        {/* Animated Tab Navigation */}
        <div className="flex items-center space-x-1 py-2 overflow-x-auto scrollbar-none border-t border-neutral-800/50">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => onTabChange(tab.id)}
                className={`relative flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl transition-colors whitespace-nowrap ${
                  isActive ? "text-white" : "text-neutral-400 hover:text-neutral-200"
                }`}
              >
                {isActive && (
                  <motion.div
                    layoutId="activeNavTab"
                    className="absolute inset-0 rounded-xl bg-neutral-800/90 border border-neutral-700/80"
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  />
                )}
                <Icon className="w-3.5 h-3.5 relative z-10" />
                <span className="relative z-10">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </header>
  );
}
