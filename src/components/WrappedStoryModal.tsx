"use client";

import React, { useState, useEffect, useCallback } from "react";
import Image from "next/image";
import { TeamWrappedStats } from "@/types/football";
import { X, ChevronLeft, ChevronRight, Share2, Sparkles, Trophy, Shield, Swords, Home, Plane } from "lucide-react";
import confetti from "canvas-confetti";

interface WrappedStoryModalProps {
  stats: TeamWrappedStats;
  isOpen: boolean;
  onClose: () => void;
}

export function WrappedStoryModal({ stats, isOpen, onClose }: WrappedStoryModalProps) {
  const [currentSlide, setCurrentSlide] = useState(0);
  const totalSlides = 6;

  const triggerConfetti = useCallback(() => {
    confetti({
      particleCount: 80,
      spread: 70,
      origin: { y: 0.6 },
      colors: ["#10b981", "#3b82f6", "#f59e0b", "#ec4899"],
    });
  }, []);

  const nextSlide = useCallback(() => {
    if (currentSlide < totalSlides - 1) {
      const next = currentSlide + 1;
      setCurrentSlide(next);
      if (next === totalSlides - 1) {
        triggerConfetti();
      }
    }
  }, [currentSlide, totalSlides, triggerConfetti]);

  const prevSlide = useCallback(() => {
    if (currentSlide > 0) {
      setCurrentSlide(currentSlide - 1);
    }
  }, [currentSlide]);

  useEffect(() => {
    if (!isOpen) {
      setCurrentSlide(0);
      return;
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") nextSlide();
      if (e.key === "ArrowLeft") prevSlide();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose, nextSlide, prevSlide]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-2xl p-4 sm:p-6 animate-in fade-in duration-200">
      {/* Container simulating mobile story on desktop */}
      <div className="relative w-full max-w-md h-[680px] max-h-[90vh] rounded-3xl overflow-hidden bg-gradient-to-b from-neutral-900 via-neutral-950 to-black border border-neutral-800 shadow-2xl flex flex-col justify-between">
        {/* Top Story Progress Bars */}
        <div className="absolute top-0 inset-x-0 z-30 p-4 pb-2 bg-gradient-to-b from-black/80 to-transparent">
          <div className="flex gap-1.5 mb-3">
            {Array.from({ length: totalSlides }).map((_, idx) => (
              <div
                key={idx}
                className="h-1 flex-1 bg-neutral-700/60 rounded-full overflow-hidden"
              >
                <div
                  className={`h-full bg-emerald-400 transition-all duration-300 ${
                    idx < currentSlide
                      ? "w-full"
                      : idx === currentSlide
                      ? "w-full animate-pulse"
                      : "w-0"
                  }`}
                />
              </div>
            ))}
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold tracking-wider uppercase text-emerald-400">
                Football Wrapped
              </span>
              <span className="text-[10px] text-neutral-400">
                • {stats.leagueName}
              </span>
            </div>
            <button
              onClick={onClose}
              className="p-1 rounded-full bg-neutral-800/80 text-neutral-300 hover:text-white hover:bg-neutral-700 transition"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Story Body with Slides */}
        <div className="flex-1 flex flex-col justify-center px-6 pt-16 pb-8 relative z-10 text-neutral-100 select-none">
          {/* SLIDE 0: INTRO */}
          {currentSlide === 0 && (
            <div className="flex flex-col items-center text-center space-y-6 animate-in fade-in zoom-in-95 duration-300">
              <div className="relative">
                <div className="absolute -inset-4 bg-emerald-500/20 rounded-full blur-xl animate-pulse" />
                <div className="relative w-28 h-28 p-3 rounded-2xl bg-neutral-900 border border-neutral-700 shadow-2xl flex items-center justify-center">
                  <Image
                    src={stats.teamCrest}
                    alt={stats.teamName}
                    width={80}
                    height={80}
                    className="object-contain"
                    unoptimized
                  />
                </div>
              </div>

              <div>
                <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 mb-3">
                  Season 2024 / 2025
                </span>
                <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
                  {stats.teamName}
                </h2>
                <p className="text-sm text-neutral-400 mt-2 max-w-xs mx-auto">
                  Every kick, every comeback, every goal. Here is your full season story unwrapped.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3 w-full max-w-xs pt-4">
                <div className="p-3 rounded-xl bg-neutral-900/80 border border-neutral-800 text-center">
                  <span className="block text-2xl font-black text-emerald-400">
                    {stats.matchesPlayed}
                  </span>
                  <span className="text-xs text-neutral-400 uppercase font-medium">Matches Finished</span>
                </div>
                <div className="p-3 rounded-xl bg-neutral-900/80 border border-neutral-800 text-center">
                  <span className="block text-2xl font-black text-cyan-400">
                    {stats.points}
                  </span>
                  <span className="text-xs text-neutral-400 uppercase font-medium">Points Earned</span>
                </div>
              </div>
            </div>
          )}

          {/* SLIDE 1: THE RECORD & GOALS */}
          {currentSlide === 1 && (
            <div className="space-y-6 animate-in fade-in zoom-in-95 duration-300">
              <div className="text-center">
                <span className="text-xs font-semibold uppercase text-emerald-400 tracking-wider">
                  The Record
                </span>
                <h3 className="text-2xl font-black mt-1">The Campaign in Numbers</h3>
              </div>

              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="p-3 rounded-xl bg-emerald-950/40 border border-emerald-800/40">
                  <span className="text-2xl font-extrabold text-emerald-400">{stats.wins}</span>
                  <span className="block text-[11px] text-neutral-400 uppercase">Wins</span>
                </div>
                <div className="p-3 rounded-xl bg-amber-950/40 border border-amber-800/40">
                  <span className="text-2xl font-extrabold text-amber-400">{stats.draws}</span>
                  <span className="block text-[11px] text-neutral-400 uppercase">Draws</span>
                </div>
                <div className="p-3 rounded-xl bg-rose-950/40 border border-rose-800/40">
                  <span className="text-2xl font-extrabold text-rose-400">{stats.losses}</span>
                  <span className="block text-[11px] text-neutral-400 uppercase">Losses</span>
                </div>
              </div>

              {/* Goal stats card */}
              <div className="p-4 rounded-2xl bg-neutral-900/90 border border-neutral-800 space-y-3">
                <div className="flex justify-between items-center text-sm">
                  <span className="text-neutral-400">Win Rate</span>
                  <span className="font-bold text-emerald-400">{stats.winRate}%</span>
                </div>
                <div className="w-full bg-neutral-800 rounded-full h-2">
                  <div
                    className="bg-emerald-400 h-2 rounded-full transition-all duration-500"
                    style={{ width: `${stats.winRate}%` }}
                  />
                </div>

                <div className="flex justify-between items-center pt-2 text-sm border-t border-neutral-800">
                  <span className="text-neutral-400">Goals Scored vs Conceded</span>
                  <span className="font-bold text-white">
                    {stats.goalsFor} <span className="text-neutral-500">/</span> {stats.goalsAgainst}
                  </span>
                </div>

                <div className="flex justify-between items-center text-sm">
                  <span className="text-neutral-400">Goal Difference</span>
                  <span
                    className={`font-bold ${
                      stats.goalDifference >= 0 ? "text-emerald-400" : "text-rose-400"
                    }`}
                  >
                    {stats.goalDifference > 0 ? `+${stats.goalDifference}` : stats.goalDifference}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* SLIDE 2: HIGHEST HIGH VS LOWEST LOW */}
          {currentSlide === 2 && (
            <div className="space-y-6 animate-in fade-in zoom-in-95 duration-300">
              <div className="text-center">
                <span className="text-xs font-semibold uppercase text-emerald-400 tracking-wider">
                  Extremes
                </span>
                <h3 className="text-2xl font-black mt-1">Highest High & Lowest Low</h3>
              </div>

              {/* Highest High */}
              <div className="p-4 rounded-2xl bg-gradient-to-r from-emerald-950/50 to-neutral-900 border border-emerald-500/30">
                <div className="flex items-center gap-2 text-xs font-bold text-emerald-400 mb-1">
                  <Trophy className="w-4 h-4" />
                  BIGGEST MASTERCLASS
                </div>
                {stats.biggestWin ? (
                  <div>
                    <div className="text-xl font-black text-white">
                      vs {stats.biggestWin.opponent} ({stats.biggestWin.scoreline})
                    </div>
                    <p className="text-xs text-neutral-400 mt-1">
                      {stats.biggestWin.venue} fixture on {stats.biggestWin.date}
                    </p>
                  </div>
                ) : (
                  <p className="text-xs text-neutral-400">No victories logged yet this season.</p>
                )}
              </div>

              {/* Lowest Low */}
              <div className="p-4 rounded-2xl bg-gradient-to-r from-rose-950/50 to-neutral-900 border border-rose-500/30">
                <div className="flex items-center gap-2 text-xs font-bold text-rose-400 mb-1">
                  <Swords className="w-4 h-4" />
                  TOUGHEST HEARTBREAK
                </div>
                {stats.toughestDefeat ? (
                  <div>
                    <div className="text-xl font-black text-white">
                      vs {stats.toughestDefeat.opponent} ({stats.toughestDefeat.scoreline})
                    </div>
                    <p className="text-xs text-neutral-400 mt-1">
                      {stats.toughestDefeat.venue} fixture on {stats.toughestDefeat.date}
                    </p>
                  </div>
                ) : (
                  <p className="text-xs text-emerald-400 font-semibold">Undefeated all season! 🛡️</p>
                )}
              </div>
            </div>
          )}

          {/* SLIDE 3: HOME VS AWAY */}
          {currentSlide === 3 && (
            <div className="space-y-6 animate-in fade-in zoom-in-95 duration-300">
              <div className="text-center">
                <span className="text-xs font-semibold uppercase text-emerald-400 tracking-wider">
                  Territory
                </span>
                <h3 className="text-2xl font-black mt-1">Fortress vs The Road</h3>
              </div>

              {/* Home */}
              <div className="p-4 rounded-2xl bg-neutral-900/90 border border-neutral-800">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2 font-bold text-emerald-400 text-sm">
                    <Home className="w-4 h-4" /> Home Turf
                  </div>
                  <span className="text-xs font-semibold text-neutral-300">
                    {stats.home.points} pts in {stats.home.played} games
                  </span>
                </div>
                <div className="flex gap-2 text-xs text-center">
                  <span className="flex-1 py-1 rounded bg-neutral-800 text-emerald-300">
                    {stats.home.wins}W
                  </span>
                  <span className="flex-1 py-1 rounded bg-neutral-800 text-amber-300">
                    {stats.home.draws}D
                  </span>
                  <span className="flex-1 py-1 rounded bg-neutral-800 text-rose-300">
                    {stats.home.losses}L
                  </span>
                </div>
              </div>

              {/* Away */}
              <div className="p-4 rounded-2xl bg-neutral-900/90 border border-neutral-800">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2 font-bold text-cyan-400 text-sm">
                    <Plane className="w-4 h-4" /> Away Days
                  </div>
                  <span className="text-xs font-semibold text-neutral-300">
                    {stats.away.points} pts in {stats.away.played} games
                  </span>
                </div>
                <div className="flex gap-2 text-xs text-center">
                  <span className="flex-1 py-1 rounded bg-neutral-800 text-emerald-300">
                    {stats.away.wins}W
                  </span>
                  <span className="flex-1 py-1 rounded bg-neutral-800 text-amber-300">
                    {stats.away.draws}D
                  </span>
                  <span className="flex-1 py-1 rounded bg-neutral-800 text-rose-300">
                    {stats.away.losses}L
                  </span>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-neutral-900 text-center border border-neutral-800">
                <span className="text-xs text-neutral-400">Clean Sheets Kept</span>
                <div className="text-xl font-black text-emerald-400 mt-0.5">
                  🛡️ {stats.cleanSheets} Shutouts
                </div>
              </div>
            </div>
          )}

          {/* SLIDE 4: THE TALISMAN */}
          {currentSlide === 4 && (
            <div className="space-y-6 animate-in fade-in zoom-in-95 duration-300 text-center">
              <div>
                <span className="text-xs font-semibold uppercase text-emerald-400 tracking-wider">
                  Star Power
                </span>
                <h3 className="text-2xl font-black mt-1">The Goal Machine</h3>
              </div>

              <div className="p-6 rounded-2xl bg-gradient-to-b from-neutral-900 to-neutral-950 border border-neutral-800">
                <div className="text-4xl mb-3">⚡</div>
                <h4 className="text-2xl font-extrabold text-white">
                  {stats.topScorer ? stats.topScorer.name : "Team Effort"}
                </h4>
                <p className="text-emerald-400 font-bold text-lg mt-1">
                  {stats.topScorer ? `⚽ ${stats.topScorer.goals} League Goals` : "Balanced attack"}
                </p>
                <p className="text-xs text-neutral-400 mt-2 max-w-xs mx-auto">
                  Driving the attack and clinical finishing when it mattered most.
                </p>
              </div>

              <div className="p-3 rounded-xl bg-neutral-900/80 border border-neutral-800 text-center">
                <span className="text-xs text-neutral-400 uppercase">Average Goals / Match</span>
                <div className="text-xl font-bold text-cyan-400">
                  {stats.avgGoalsScored} Scored • {stats.avgGoalsConceded} Conceded
                </div>
              </div>
            </div>
          )}

          {/* SLIDE 5: SEASON ARCHETYPE & CELEBRATION */}
          {currentSlide === 5 && (
            <div className="space-y-6 animate-in fade-in zoom-in-95 duration-300 text-center">
              <div>
                <span className="text-xs font-semibold uppercase text-emerald-400 tracking-wider">
                  Club Persona
                </span>
                <h3 className="text-2xl font-black mt-1">Season Identity</h3>
              </div>

              <div className="relative p-6 rounded-3xl bg-neutral-900/90 border border-neutral-700/80 shadow-2xl overflow-hidden">
                <div className="text-5xl mb-3">{stats.archetype.emoji}</div>
                <h4 className="text-2xl font-black bg-gradient-to-r from-emerald-400 to-teal-200 bg-clip-text text-transparent">
                  {stats.archetype.title}
                </h4>
                <p className="text-xs text-neutral-300 mt-2 leading-relaxed">
                  {stats.archetype.description}
                </p>

                <div className="mt-4 pt-4 border-t border-neutral-800 flex justify-center gap-4 text-xs font-semibold text-neutral-400">
                  <span>{stats.wins} Wins</span>
                  <span>•</span>
                  <span>{stats.points} Points</span>
                  <span>•</span>
                  <span>{stats.winRate}% Win Rate</span>
                </div>
              </div>

              <button
                onClick={() => {
                  triggerConfetti();
                  if (navigator.share) {
                    navigator.share({
                      title: `${stats.teamName} Football Wrapped 2024/25`,
                      text: `My club ${stats.teamName} was branded "${stats.archetype.title}" with ${stats.points} points in the ${stats.leagueName}!`,
                      url: window.location.href,
                    }).catch(() => {});
                  }
                }}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-neutral-950 font-bold text-sm flex items-center justify-center gap-2 hover:brightness-110 active:scale-95 transition"
              >
                <Share2 className="w-4 h-4" />
                Share Your Wrapped
              </button>
            </div>
          )}
        </div>

        {/* Bottom controls */}
        <div className="p-4 z-20 flex items-center justify-between border-t border-neutral-800/60 bg-neutral-950/60">
          <button
            onClick={prevSlide}
            disabled={currentSlide === 0}
            className="p-2 rounded-full bg-neutral-900 disabled:opacity-30 text-neutral-300 hover:text-white transition"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          <span className="text-xs text-neutral-500 font-medium">
            {currentSlide + 1} / {totalSlides}
          </span>

          <button
            onClick={nextSlide}
            disabled={currentSlide === totalSlides - 1}
            className="p-2 rounded-full bg-neutral-900 disabled:opacity-30 text-neutral-300 hover:text-white transition"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
}
