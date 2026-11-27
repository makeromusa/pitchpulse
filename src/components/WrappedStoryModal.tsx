"use client";

import React, { useState, useEffect, useCallback } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "motion/react";
import { TeamWrappedStats } from "@/types/football";
import {
  X,
  ChevronLeft,
  ChevronRight,
  Share2,
  Download,
  Trophy,
  Swords,
  Home,
  Plane,
  Flame,
  Clock,
  Pause,
  Play,
  Check,
} from "lucide-react";
import confetti from "canvas-confetti";

interface WrappedStoryModalProps {
  stats: TeamWrappedStats;
  isOpen: boolean;
  onClose: () => void;
}

const SLIDE_DURATION_MS = 6500;

export function WrappedStoryModal({ stats, isOpen, onClose }: WrappedStoryModalProps) {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [direction, setDirection] = useState(1);
  const [isPaused, setIsPaused] = useState(false);
  const [copied, setCopied] = useState(false);
  const totalSlides = 8;

  const triggerConfetti = useCallback(() => {
    confetti({
      particleCount: 90,
      spread: 75,
      origin: { y: 0.6 },
      colors: [stats.theme.primary, "#10b981", "#f59e0b", "#38bdf8"],
    });
  }, [stats.theme.primary]);

  const goToSlide = useCallback(
    (next: number) => {
      if (next < 0 || next >= totalSlides) return;
      setDirection(next > currentSlide ? 1 : -1);
      setCurrentSlide(next);
      if (next === totalSlides - 1) {
        triggerConfetti();
      }
    },
    [currentSlide, totalSlides, triggerConfetti]
  );

  const nextSlide = useCallback(() => {
    if (currentSlide < totalSlides - 1) {
      goToSlide(currentSlide + 1);
    }
  }, [currentSlide, totalSlides, goToSlide]);

  const prevSlide = useCallback(() => {
    if (currentSlide > 0) {
      goToSlide(currentSlide - 1);
    }
  }, [currentSlide, goToSlide]);

  // Keyboard navigation
  useEffect(() => {
    if (!isOpen) {
      setCurrentSlide(0);
      setIsPaused(false);
      return;
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") nextSlide();
      if (e.key === "ArrowLeft") prevSlide();
      if (e.key === " ") {
        e.preventDefault();
        setIsPaused((p) => !p);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose, nextSlide, prevSlide]);

  // Auto-advance timer
  useEffect(() => {
    if (!isOpen || isPaused || currentSlide >= totalSlides - 1) return;
    const timer = setTimeout(() => {
      nextSlide();
    }, SLIDE_DURATION_MS);
    return () => clearTimeout(timer);
  }, [isOpen, isPaused, currentSlide, totalSlides, nextSlide]);

  // Generate downloadable PNG summary card
  const handleDownloadCard = useCallback(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 1080;
    canvas.height = 1350;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Background gradient
    const bg = ctx.createLinearGradient(0, 0, 0, 1350);
    bg.addColorStop(0, "#0a0a0a");
    bg.addColorStop(0.5, "#111827");
    bg.addColorStop(1, "#050505");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 1080, 1350);

    // Accent glow
    const glow = ctx.createRadialGradient(540, 260, 40, 540, 260, 520);
    glow.addColorStop(0, stats.theme.glow);
    glow.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, 1080, 1350);

    // Header badge
    ctx.fillStyle = stats.theme.primary;
    ctx.font = "bold 28px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(`FOOTBALL WRAPPED • ${stats.seasonLabel}`, 540, 110);

    // Club Name
    ctx.fillStyle = "#ffffff";
    ctx.font = "900 58px system-ui, sans-serif";
    ctx.fillText(stats.teamName.toUpperCase(), 540, 210);

    ctx.fillStyle = "#9ca3af";
    ctx.font = "600 30px system-ui, sans-serif";
    ctx.fillText(
      `${stats.leagueName}${stats.leagueContext.rank ? ` • Rank #${stats.leagueContext.rank}` : ""}`,
      540,
      265
    );

    // Archetype Box
    ctx.fillStyle = "rgba(255,255,255,0.05)";
    ctx.strokeStyle = stats.theme.primary;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(100, 330, 880, 250, 32);
    ctx.fill();
    ctx.stroke();

    ctx.font = "64px system-ui, sans-serif";
    ctx.fillText(stats.archetype.emoji, 540, 425);
    ctx.fillStyle = "#ffffff";
    ctx.font = "900 44px system-ui, sans-serif";
    ctx.fillText(stats.archetype.title, 540, 495);
    ctx.fillStyle = "#d1d5db";
    ctx.font = "500 24px system-ui, sans-serif";
    ctx.fillText(stats.archetype.subtitle, 540, 545);

    // 4 Stat Tiles
    const tiles = [
      { label: "POINTS", val: `${stats.points}` },
      { label: "WIN RATE", val: `${stats.winRate}%` },
      { label: "GOALS FOR", val: `${stats.goalsFor}` },
      { label: "CLEAN SHEETS", val: `${stats.cleanSheets}` },
    ];

    tiles.forEach((t, i) => {
      const col = i % 2;
      const row = Math.floor(i / 2);
      const x = 100 + col * 460;
      const y = 630 + row * 210;

      ctx.fillStyle = "rgba(255,255,255,0.04)";
      ctx.beginPath();
      ctx.roundRect(x, y, 420, 180, 24);
      ctx.fill();

      ctx.fillStyle = "#9ca3af";
      ctx.font = "bold 22px system-ui, sans-serif";
      ctx.fillText(t.label, x + 210, y + 65);

      ctx.fillStyle = "#ffffff";
      ctx.font = "900 64px system-ui, sans-serif";
      ctx.fillText(t.val, x + 210, y + 140);
    });

    // Biggest Win & Streak footer
    ctx.fillStyle = "#d1d5db";
    ctx.font = "600 28px system-ui, sans-serif";
    if (stats.biggestWin) {
      ctx.fillText(
        `Biggest Win: ${stats.biggestWin.scoreline} vs ${stats.biggestWin.opponent}`,
        540,
        1110
      );
    }
    ctx.fillText(
      `Longest Unbeaten Run: ${stats.streaks.longestUnbeatenStreak} Matches  •  PPG: ${stats.ppg}`,
      540,
      1165
    );

    ctx.fillStyle = "#6b7280";
    ctx.font = "500 22px system-ui, sans-serif";
    ctx.fillText("Generated by Football Wrapped Pro", 540, 1280);

    const link = document.createElement("a");
    link.download = `${stats.teamShortName.toLowerCase().replace(/\s+/g, "-")}-wrapped.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
    triggerConfetti();
  }, [stats, triggerConfetti]);

  const handleShare = useCallback(() => {
    const text = `${stats.archetype.emoji} ${stats.teamName} ${stats.seasonLabel} Wrapped: "${stats.archetype.title}" — ${stats.points} pts (${stats.ppg} PPG), ${stats.winRate}% win rate, ${stats.cleanSheets} clean sheets!`;
    if (navigator.share) {
      navigator.share({ title: `${stats.teamName} Wrapped`, text, url: window.location.href }).catch(() => {});
    } else if (navigator.clipboard) {
      navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
    triggerConfetti();
  }, [stats, triggerConfetti]);

  if (!isOpen) return null;

  const slideVariants = {
    enter: (dir: number) => ({
      x: dir > 0 ? 48 : -48,
      opacity: 0,
      scale: 0.96,
    }),
    center: {
      x: 0,
      opacity: 1,
      scale: 1,
    },
    exit: (dir: number) => ({
      x: dir > 0 ? -48 : 48,
      opacity: 0,
      scale: 0.96,
    }),
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-2xl p-3 sm:p-6">
      <div className="relative w-full max-w-md h-[700px] max-h-[92vh] rounded-3xl overflow-hidden bg-neutral-950 border border-neutral-800 shadow-2xl flex flex-col justify-between">
        {/* Dynamic Club Radial Glow */}
        <div
          className="absolute inset-0 pointer-events-none transition-all duration-700"
          style={{
            background: `radial-gradient(circle at 50% 18%, ${stats.theme.glow}, transparent 68%)`,
          }}
        />

        {/* Top Progress Bars & Controls */}
        <div className="relative z-30 p-4 pb-2 bg-gradient-to-b from-black/80 to-transparent">
          <div className="flex gap-1.5 mb-3">
            {Array.from({ length: totalSlides }).map((_, idx) => (
              <button
                key={idx}
                onClick={() => goToSlide(idx)}
                className="h-1.5 flex-1 bg-neutral-800 rounded-full overflow-hidden cursor-pointer"
                aria-label={`Go to slide ${idx + 1}`}
              >
                {idx < currentSlide && (
                  <div className="h-full w-full" style={{ backgroundColor: stats.theme.primary }} />
                )}
                {idx === currentSlide && (
                  <motion.div
                    key={`progress-${currentSlide}-${isPaused}`}
                    className="h-full"
                    style={{ backgroundColor: stats.theme.primary }}
                    initial={{ width: isPaused ? "100%" : "0%" }}
                    animate={{ width: "100%" }}
                    transition={{
                      duration: isPaused || currentSlide === totalSlides - 1 ? 0 : SLIDE_DURATION_MS / 1000,
                      ease: "linear",
                    }}
                  />
                )}
              </button>
            ))}
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span
                className="text-xs font-extrabold tracking-wider uppercase"
                style={{ color: stats.theme.primary }}
              >
                Football Wrapped
              </span>
              <span className="text-[11px] text-neutral-400">• {stats.leagueName}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => setIsPaused((p) => !p)}
                className="p-1.5 rounded-full bg-neutral-900/80 text-neutral-300 hover:text-white hover:bg-neutral-800 transition"
                title={isPaused ? "Resume story" : "Pause story"}
              >
                {isPaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
              </button>
              <button
                onClick={onClose}
                className="p-1.5 rounded-full bg-neutral-900/80 text-neutral-300 hover:text-white hover:bg-neutral-800 transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Animated Slide Content */}
        <div className="flex-1 flex flex-col justify-center px-6 py-4 relative z-10 text-neutral-100 select-none overflow-hidden">
          <AnimatePresence mode="wait" custom={direction}>
            <motion.div
              key={currentSlide}
              custom={direction}
              variants={slideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ type: "spring", stiffness: 280, damping: 28 }}
              className="w-full"
            >
              {/* SLIDE 0: INTRO */}
              {currentSlide === 0 && (
                <div className="flex flex-col items-center text-center space-y-6">
                  <div className="relative">
                    <div
                      className="absolute -inset-5 rounded-full blur-2xl opacity-70 animate-pulse"
                      style={{ backgroundColor: stats.theme.glow }}
                    />
                    <div className="relative w-28 h-28 p-3.5 rounded-3xl bg-neutral-900/90 border border-neutral-700/80 shadow-2xl flex items-center justify-center">
                      <Image
                        src={stats.teamCrest}
                        alt={stats.teamName}
                        width={84}
                        height={84}
                        className="object-contain"
                        unoptimized
                      />
                    </div>
                  </div>

                  <div>
                    <span
                      className="inline-block px-3 py-1 rounded-full text-xs font-bold border mb-3"
                      style={{
                        color: stats.theme.primary,
                        borderColor: `${stats.theme.primary}44`,
                        backgroundColor: `${stats.theme.primary}15`,
                      }}
                    >
                      Season {stats.seasonLabel}
                    </span>
                    <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
                      {stats.teamName}
                    </h2>
                    <p className="text-sm text-neutral-400 mt-2 max-w-xs mx-auto">
                      Every goal, comeback, and turning point — your campaign story unwrapped.
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-3 w-full max-w-xs pt-2">
                    <div className="p-3.5 rounded-2xl bg-neutral-900/80 border border-neutral-800 text-center">
                      <span className="block text-2xl font-black text-white">
                        {stats.matchesPlayed}
                      </span>
                      <span className="text-[11px] text-neutral-400 uppercase font-semibold">
                        Matches Played
                      </span>
                    </div>
                    <div className="p-3.5 rounded-2xl bg-neutral-900/80 border border-neutral-800 text-center">
                      <span
                        className="block text-2xl font-black"
                        style={{ color: stats.theme.primary }}
                      >
                        {stats.points}
                      </span>
                      <span className="text-[11px] text-neutral-400 uppercase font-semibold">
                        Points Earned
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {/* SLIDE 1: THE CAMPAIGN & PROJECTION */}
              {currentSlide === 1 && (
                <div className="space-y-5">
                  <div className="text-center">
                    <span className="text-xs font-bold uppercase text-emerald-400 tracking-wider">
                      The Campaign
                    </span>
                    <h3 className="text-2xl font-black mt-1">By The Numbers</h3>
                  </div>

                  <div className="grid grid-cols-3 gap-2 text-center">
                    <div className="p-3 rounded-2xl bg-emerald-950/40 border border-emerald-800/40">
                      <span className="text-2xl font-black text-emerald-400">{stats.wins}</span>
                      <span className="block text-[11px] text-neutral-400 uppercase">Wins</span>
                    </div>
                    <div className="p-3 rounded-2xl bg-amber-950/40 border border-amber-800/40">
                      <span className="text-2xl font-black text-amber-400">{stats.draws}</span>
                      <span className="block text-[11px] text-neutral-400 uppercase">Draws</span>
                    </div>
                    <div className="p-3 rounded-2xl bg-rose-950/40 border border-rose-800/40">
                      <span className="text-2xl font-black text-rose-400">{stats.losses}</span>
                      <span className="block text-[11px] text-neutral-400 uppercase">Losses</span>
                    </div>
                  </div>

                  <div className="p-4 rounded-2xl bg-neutral-900/90 border border-neutral-800 space-y-3 text-sm">
                    <div className="flex justify-between items-center">
                      <span className="text-neutral-400">Points Per Game (PPG)</span>
                      <span className="font-black text-white">{stats.ppg}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-neutral-400">Projected Season Finish</span>
                      <span className="font-black text-cyan-400">{stats.projectedPoints} pts</span>
                    </div>
                    {stats.leagueContext.attackRank && stats.leagueContext.defenseRank && (
                      <div className="flex justify-between items-center pt-2 border-t border-neutral-800">
                        <span className="text-neutral-400">League Rankings</span>
                        <span className="font-bold text-emerald-400">
                          #{stats.leagueContext.attackRank} Attack • #{stats.leagueContext.defenseRank} Defense
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* SLIDE 2: STREAKS & MOMENTUM */}
              {currentSlide === 2 && (
                <div className="space-y-5 text-center">
                  <div>
                    <span className="text-xs font-bold uppercase text-amber-400 tracking-wider">
                      Momentum
                    </span>
                    <h3 className="text-2xl font-black mt-1">Streaks & Rhythm</h3>
                  </div>

                  <div className="p-5 rounded-2xl bg-neutral-900/90 border border-neutral-800">
                    <Flame className="w-8 h-8 text-amber-400 mx-auto mb-2" />
                    <div className="text-4xl font-black text-white">
                      {stats.streaks.longestUnbeatenStreak}
                    </div>
                    <div className="text-xs uppercase font-bold text-amber-400 mt-1">
                      Longest Unbeaten Run
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="p-4 rounded-2xl bg-neutral-900/80 border border-neutral-800">
                      <div className="text-2xl font-black text-emerald-400">
                        {stats.streaks.longestWinStreak}
                      </div>
                      <div className="text-[11px] text-neutral-400 mt-1">Best Win Streak</div>
                    </div>
                    <div className="p-4 rounded-2xl bg-neutral-900/80 border border-neutral-800">
                      <div className="text-2xl font-black text-cyan-400">
                        {stats.streaks.longestScoringStreak}
                      </div>
                      <div className="text-[11px] text-neutral-400 mt-1">Consecutive Games Scored</div>
                    </div>
                  </div>

                  <div className="text-xs text-neutral-400">
                    Current status:{" "}
                    <span className="text-white font-bold">{stats.streaks.currentStreakLabel}</span>
                  </div>
                </div>
              )}

              {/* SLIDE 3: HALF-BY-HALF DNA */}
              {currentSlide === 3 && (
                <div className="space-y-5">
                  <div className="text-center">
                    <span className="text-xs font-bold uppercase text-cyan-400 tracking-wider">
                      Game State DNA
                    </span>
                    <h3 className="text-2xl font-black mt-1 flex items-center justify-center gap-2">
                      <Clock className="w-5 h-5 text-cyan-400" /> First Half vs Second Half
                    </h3>
                  </div>

                  <div className="grid grid-cols-2 gap-3 text-center">
                    <div className="p-4 rounded-2xl bg-neutral-900/90 border border-neutral-800">
                      <span className="text-xs text-neutral-400 font-semibold">1st Half Goals</span>
                      <div className="text-3xl font-black text-white mt-1">
                        {stats.halfSplits.firstHalfGF}
                      </div>
                      <span className="text-[11px] text-neutral-500">
                        {stats.halfSplits.firstHalfGA} conceded
                      </span>
                    </div>
                    <div className="p-4 rounded-2xl bg-neutral-900/90 border border-neutral-800">
                      <span className="text-xs text-neutral-400 font-semibold">2nd Half Goals</span>
                      <div className="text-3xl font-black text-emerald-400 mt-1">
                        {stats.halfSplits.secondHalfGF}
                      </div>
                      <span className="text-[11px] text-neutral-500">
                        {stats.halfSplits.secondHalfGA} conceded
                      </span>
                    </div>
                  </div>

                  <div className="p-4 rounded-2xl bg-neutral-900/90 border border-neutral-800 flex justify-around text-center">
                    <div>
                      <div className="text-2xl font-black text-emerald-400">
                        {stats.halfSplits.comebackWins}
                      </div>
                      <div className="text-[11px] text-neutral-400">HT Comeback Wins</div>
                    </div>
                    <div className="w-px bg-neutral-800" />
                    <div>
                      <div className="text-2xl font-black text-amber-400">{stats.over25Rate}%</div>
                      <div className="text-[11px] text-neutral-400">Over 2.5 Goals</div>
                    </div>
                  </div>
                </div>
              )}

              {/* SLIDE 4: HIGHEST HIGH VS LOWEST LOW */}
              {currentSlide === 4 && (
                <div className="space-y-5">
                  <div className="text-center">
                    <span className="text-xs font-bold uppercase text-emerald-400 tracking-wider">
                      Extremes
                    </span>
                    <h3 className="text-2xl font-black mt-1">Highest High & Lowest Low</h3>
                  </div>

                  <div className="p-4 rounded-2xl bg-gradient-to-r from-emerald-950/60 to-neutral-900 border border-emerald-500/30">
                    <div className="flex items-center gap-2 text-xs font-bold text-emerald-400 mb-1">
                      <Trophy className="w-4 h-4" /> BIGGEST MASTERCLASS
                    </div>
                    {stats.biggestWin ? (
                      <>
                        <div className="text-xl font-black text-white">
                          {stats.biggestWin.scoreline} vs {stats.biggestWin.opponent}
                        </div>
                        <p className="text-xs text-neutral-400 mt-1">
                          {stats.biggestWin.venue} • {stats.biggestWin.date}
                        </p>
                      </>
                    ) : (
                      <p className="text-xs text-neutral-400">No victories logged yet.</p>
                    )}
                  </div>

                  <div className="p-4 rounded-2xl bg-gradient-to-r from-rose-950/60 to-neutral-900 border border-rose-500/30">
                    <div className="flex items-center gap-2 text-xs font-bold text-rose-400 mb-1">
                      <Swords className="w-4 h-4" /> TOUGHEST HEARTBREAK
                    </div>
                    {stats.toughestDefeat ? (
                      <>
                        <div className="text-xl font-black text-white">
                          {stats.toughestDefeat.scoreline} vs {stats.toughestDefeat.opponent}
                        </div>
                        <p className="text-xs text-neutral-400 mt-1">
                          {stats.toughestDefeat.venue} • {stats.toughestDefeat.date}
                        </p>
                      </>
                    ) : (
                      <p className="text-xs text-emerald-400 font-semibold">
                        Undefeated all season! 🛡️
                      </p>
                    )}
                  </div>
                </div>
              )}

              {/* SLIDE 5: HOME VS AWAY */}
              {currentSlide === 5 && (
                <div className="space-y-5">
                  <div className="text-center">
                    <span className="text-xs font-bold uppercase text-emerald-400 tracking-wider">
                      Territory
                    </span>
                    <h3 className="text-2xl font-black mt-1">Fortress vs The Road</h3>
                  </div>

                  <div className="p-4 rounded-2xl bg-neutral-900/90 border border-neutral-800">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2 font-bold text-emerald-400 text-sm">
                        <Home className="w-4 h-4" /> Home Turf
                      </div>
                      <span className="text-xs font-bold text-white">{stats.homePpg} PPG</span>
                    </div>
                    <div className="flex gap-2 text-xs text-center">
                      <span className="flex-1 py-1.5 rounded-lg bg-neutral-800 text-emerald-300 font-bold">
                        {stats.home.wins}W
                      </span>
                      <span className="flex-1 py-1.5 rounded-lg bg-neutral-800 text-amber-300 font-bold">
                        {stats.home.draws}D
                      </span>
                      <span className="flex-1 py-1.5 rounded-lg bg-neutral-800 text-rose-300 font-bold">
                        {stats.home.losses}L
                      </span>
                    </div>
                  </div>

                  <div className="p-4 rounded-2xl bg-neutral-900/90 border border-neutral-800">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2 font-bold text-cyan-400 text-sm">
                        <Plane className="w-4 h-4" /> Away Days
                      </div>
                      <span className="text-xs font-bold text-white">{stats.awayPpg} PPG</span>
                    </div>
                    <div className="flex gap-2 text-xs text-center">
                      <span className="flex-1 py-1.5 rounded-lg bg-neutral-800 text-emerald-300 font-bold">
                        {stats.away.wins}W
                      </span>
                      <span className="flex-1 py-1.5 rounded-lg bg-neutral-800 text-amber-300 font-bold">
                        {stats.away.draws}D
                      </span>
                      <span className="flex-1 py-1.5 rounded-lg bg-neutral-800 text-rose-300 font-bold">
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

              {/* SLIDE 6: THE TALISMAN */}
              {currentSlide === 6 && (
                <div className="space-y-5 text-center">
                  <div>
                    <span className="text-xs font-bold uppercase text-emerald-400 tracking-wider">
                      Star Power
                    </span>
                    <h3 className="text-2xl font-black mt-1">The Goal Machine</h3>
                  </div>

                  <div className="p-6 rounded-3xl bg-gradient-to-b from-neutral-900 to-neutral-950 border border-neutral-800">
                    <div className="text-4xl mb-2">⚡</div>
                    <h4 className="text-2xl font-black text-white">
                      {stats.topScorer ? stats.topScorer.name : "Collective Attack"}
                    </h4>
                    <p className="text-emerald-400 font-extrabold text-lg mt-1">
                      {stats.topScorer
                        ? `⚽ ${stats.topScorer.goals} Goals${
                            stats.topScorer.assists ? ` • ${stats.topScorer.assists} Assists` : ""
                          }`
                        : `${stats.goalsFor} Team Goals`}
                    </p>
                    <p className="text-xs text-neutral-400 mt-2">
                      Scored in <strong className="text-white">{stats.scoringConsistency}%</strong>{" "}
                      of all league fixtures.
                    </p>
                  </div>

                  <div className="p-3.5 rounded-2xl bg-neutral-900/80 border border-neutral-800">
                    <span className="text-[11px] text-neutral-400 uppercase font-semibold">
                      Goals Per Match
                    </span>
                    <div className="text-lg font-black text-cyan-400 mt-0.5">
                      {stats.avgGoalsScored} Scored • {stats.avgGoalsConceded} Conceded
                    </div>
                  </div>
                </div>
              )}

              {/* SLIDE 7: ARCHETYPE & EXPORT */}
              {currentSlide === 7 && (
                <div className="space-y-5 text-center">
                  <div>
                    <span
                      className="text-xs font-bold uppercase tracking-wider"
                      style={{ color: stats.theme.primary }}
                    >
                      Final Verdict
                    </span>
                    <h3 className="text-2xl font-black mt-1">Season Identity</h3>
                  </div>

                  <div
                    className="relative p-6 rounded-3xl bg-neutral-900/90 border shadow-2xl overflow-hidden"
                    style={{ borderColor: `${stats.theme.primary}66` }}
                  >
                    <div className="text-5xl mb-3">{stats.archetype.emoji}</div>
                    <h4 className="text-2xl font-black text-white">{stats.archetype.title}</h4>
                    <div
                      className="text-xs font-bold uppercase tracking-wider mt-1"
                      style={{ color: stats.theme.primary }}
                    >
                      {stats.archetype.subtitle}
                    </div>
                    <p className="text-xs text-neutral-300 mt-3 leading-relaxed">
                      {stats.archetype.description}
                    </p>

                    <div className="mt-4 pt-4 border-t border-neutral-800 flex justify-center gap-3 text-xs font-bold text-neutral-400">
                      <span>{stats.points} pts</span>
                      <span>•</span>
                      <span>{stats.ppg} PPG</span>
                      <span>•</span>
                      <span>{stats.winRate}% Wins</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      onClick={handleDownloadCard}
                      className="py-3 px-3 rounded-xl bg-white text-neutral-950 font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 hover:bg-neutral-200 active:scale-95 transition"
                    >
                      <Download className="w-4 h-4" />
                      Save PNG Card
                    </button>
                    <button
                      onClick={handleShare}
                      className="py-3 px-3 rounded-xl bg-neutral-800 text-white border border-neutral-700 font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 hover:bg-neutral-700 active:scale-95 transition"
                    >
                      {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Share2 className="w-4 h-4" />}
                      {copied ? "Copied!" : "Share Stats"}
                    </button>
                  </div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Bottom Footer Controls */}
        <div className="p-4 z-20 flex items-center justify-between border-t border-neutral-800/60 bg-neutral-950/70">
          <button
            onClick={prevSlide}
            disabled={currentSlide === 0}
            className="p-2 rounded-full bg-neutral-900 disabled:opacity-30 text-neutral-300 hover:text-white transition"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          <span className="text-xs text-neutral-500 font-semibold">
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
