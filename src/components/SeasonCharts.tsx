"use client";

import React, { useState } from "react";
import { TeamWrappedStats, MatchdayPoint } from "@/types/football";
import { TrendingUp, Activity, Clock } from "lucide-react";

interface SeasonChartsProps {
  stats: TeamWrappedStats;
}

export function SeasonCharts({ stats }: SeasonChartsProps) {
  const [metric, setMetric] = useState<"points" | "gd">("points");
  const [hoveredPoint, setHoveredPoint] = useState<MatchdayPoint | null>(null);

  const timeline = stats.timeline;
  const activePoint = hoveredPoint || (timeline.length > 0 ? timeline[timeline.length - 1] : null);

  if (timeline.length === 0) {
    return null;
  }

  // SVG dimensions
  const width = 720;
  const height = 220;
  const padX = 28;
  const padY = 24;
  const innerW = width - padX * 2;
  const innerH = height - padY * 2;

  const values = timeline.map((p) => (metric === "points" ? p.cumulativePoints : p.cumulativeGD));
  const minVal = metric === "points" ? 0 : Math.min(0, ...values);
  const maxVal = Math.max(metric === "points" ? 10 : 5, ...values);
  const range = Math.max(1, maxVal - minVal);

  const coords = timeline.map((p, idx) => {
    const x =
      timeline.length === 1
        ? padX + innerW / 2
        : padX + (idx / (timeline.length - 1)) * innerW;
    const val = metric === "points" ? p.cumulativePoints : p.cumulativeGD;
    const y = padY + innerH - ((val - minVal) / range) * innerH;
    return { x, y, point: p };
  });

  const linePath = coords
    .map((c, i) => `${i === 0 ? "M" : "L"} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`)
    .join(" ");

  const baselineY =
    metric === "points"
      ? padY + innerH
      : padY + innerH - ((0 - minVal) / range) * innerH;

  const areaPath = `${linePath} L ${coords[coords.length - 1].x.toFixed(1)} ${baselineY.toFixed(
    1
  )} L ${coords[0].x.toFixed(1)} ${baselineY.toFixed(1)} Z`;

  const accent = stats.theme.primary;

  // Half-time split calculations
  const { firstHalfGF, firstHalfGA, secondHalfGF, secondHalfGA, comebackWins, pointsDroppedFromLeading, hasHalfTimeData } =
    stats.halfSplits;
  const maxHalfGoals = Math.max(1, firstHalfGF, firstHalfGA, secondHalfGF, secondHalfGA);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Main Trajectory Chart */}
      <div className="lg:col-span-2 p-5 sm:p-6 rounded-3xl bg-neutral-900/75 border border-neutral-800/90 flex flex-col justify-between">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div>
            <h3 className="text-sm sm:text-base font-bold text-white flex items-center gap-2">
              <TrendingUp className="w-4 h-4" style={{ color: accent }} />
              Season Trajectory
            </h3>
            <p className="text-xs text-neutral-400">
              Hover any matchday node to inspect the fixture and momentum
            </p>
          </div>

          <div className="flex items-center gap-1 p-1 rounded-xl bg-neutral-950 border border-neutral-800 self-start">
            <button
              onClick={() => setMetric("points")}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition ${
                metric === "points"
                  ? "bg-neutral-800 text-white"
                  : "text-neutral-400 hover:text-neutral-200"
              }`}
            >
              Cumulative Pts
            </button>
            <button
              onClick={() => setMetric("gd")}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition ${
                metric === "gd"
                  ? "bg-neutral-800 text-white"
                  : "text-neutral-400 hover:text-neutral-200"
              }`}
            >
              Goal Diff
            </button>
          </div>
        </div>

        {/* Active Matchday Readout */}
        {activePoint && (
          <div className="mb-3 px-3.5 py-2.5 rounded-xl bg-neutral-950/90 border border-neutral-800 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2.5">
              <span
                className={`px-2 py-0.5 rounded font-black text-[11px] ${
                  activePoint.result === "W"
                    ? "bg-emerald-500 text-neutral-950"
                    : activePoint.result === "D"
                    ? "bg-amber-500 text-neutral-950"
                    : "bg-rose-500 text-white"
                }`}
              >
                {activePoint.result}
              </span>
              <span className="font-bold text-white">
                MD {activePoint.matchday}: {activePoint.venue === "Home" ? "vs" : "@"} {activePoint.opponent}
              </span>
              <span className="font-black text-neutral-200 bg-neutral-800 px-2 py-0.5 rounded">
                {activePoint.scoreline}
              </span>
              <span className="text-neutral-500 hidden sm:inline">• {activePoint.date}</span>
            </div>
            <div className="font-bold" style={{ color: accent }}>
              {metric === "points"
                ? `${activePoint.cumulativePoints} total pts`
                : `${activePoint.cumulativeGD >= 0 ? "+" : ""}${activePoint.cumulativeGD} GD`}
            </div>
          </div>
        )}

        {/* SVG Chart */}
        <div className="relative w-full overflow-hidden">
          <svg
            viewBox={`0 0 ${width} ${height}`}
            className="w-full h-auto overflow-visible select-none"
            onMouseLeave={() => setHoveredPoint(null)}
          >
            <defs>
              <linearGradient id="clubAreaGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={accent} stopOpacity="0.38" />
                <stop offset="100%" stopColor={accent} stopOpacity="0.0" />
              </linearGradient>
            </defs>

            {/* Horizontal Grid Lines */}
            {[0, 0.25, 0.5, 0.75, 1].map((t, idx) => {
              const y = padY + innerH * (1 - t);
              const label = Math.round(minVal + range * t);
              return (
                <g key={idx}>
                  <line
                    x1={padX}
                    y1={y}
                    x2={width - padX}
                    y2={y}
                    stroke="#262626"
                    strokeDasharray="3 4"
                    strokeWidth="1"
                  />
                  <text
                    x={padX - 6}
                    y={y + 3}
                    textAnchor="end"
                    fill="#737373"
                    fontSize="10"
                    fontFamily="monospace"
                  >
                    {label}
                  </text>
                </g>
              );
            })}

            {/* Zero baseline for GD */}
            {metric === "gd" && minVal < 0 && (
              <line
                x1={padX}
                y1={baselineY}
                x2={width - padX}
                y2={baselineY}
                stroke="#525252"
                strokeWidth="1.2"
              />
            )}

            {/* Area & Line */}
            <path d={areaPath} fill="url(#clubAreaGrad)" />
            <path
              d={linePath}
              fill="none"
              stroke={accent}
              strokeWidth="2.75"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {/* Interactive Nodes */}
            {coords.map(({ x, y, point }) => {
              const isActive = activePoint?.matchday === point.matchday;
              const dotColor =
                point.result === "W"
                  ? "#10b981"
                  : point.result === "D"
                  ? "#f59e0b"
                  : "#f43f5e";

              return (
                <g
                  key={point.matchday}
                  className="cursor-pointer"
                  onMouseEnter={() => setHoveredPoint(point)}
                >
                  {/* Invisible wider hit target */}
                  <circle cx={x} cy={y} r={12} fill="transparent" />
                  {isActive && (
                    <circle
                      cx={x}
                      cy={y}
                      r={8}
                      fill={dotColor}
                      fillOpacity={0.25}
                    />
                  )}
                  <circle
                    cx={x}
                    cy={y}
                    r={isActive ? 5 : 3.2}
                    fill={dotColor}
                    stroke="#0a0a0a"
                    strokeWidth="1.5"
                  />
                </g>
              );
            })}
          </svg>
        </div>

        {/* Matchday Result Strip */}
        <div className="mt-4 pt-3 border-t border-neutral-800/80">
          <div className="flex items-center justify-between text-[11px] text-neutral-400 mb-2">
            <span>Matchday-by-Matchday Strip (MD1 → MD{timeline[timeline.length - 1].matchday})</span>
            <span className="text-neutral-500">
              {stats.streaks.longestUnbeatenStreak} max unbeaten
            </span>
          </div>
          <div className="flex gap-1 w-full">
            {timeline.map((p) => (
              <div
                key={p.matchday}
                onMouseEnter={() => setHoveredPoint(p)}
                title={`MD${p.matchday}: ${p.scoreline} vs ${p.opponent}`}
                className={`h-3 flex-1 rounded-sm cursor-pointer transition-transform hover:scale-y-150 ${
                  p.result === "W"
                    ? "bg-emerald-500/85 hover:bg-emerald-400"
                    : p.result === "D"
                    ? "bg-amber-500/85 hover:bg-amber-400"
                    : "bg-rose-500/85 hover:bg-rose-400"
                } ${activePoint?.matchday === p.matchday ? "ring-1 ring-white scale-y-125" : ""}`}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Right Column: Half-Time Splits & Efficiency */}
      <div className="p-5 sm:p-6 rounded-3xl bg-neutral-900/75 border border-neutral-800/90 flex flex-col justify-between space-y-5">
        <div>
          <h3 className="text-sm sm:text-base font-bold text-white flex items-center gap-2">
            <Clock className="w-4 h-4 text-cyan-400" /> Half-by-Half DNA
          </h3>
          <p className="text-xs text-neutral-400 mt-0.5">
            When goals happen & game-state mentality
          </p>
        </div>

        {hasHalfTimeData ? (
          <div className="space-y-4">
            {/* 1st Half */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="text-neutral-300 font-semibold">1st Half (1&apos;–45&apos;)</span>
                <span className="text-neutral-400">
                  <strong className="text-emerald-400">{firstHalfGF}</strong> GF /{" "}
                  <strong className="text-rose-400">{firstHalfGA}</strong> GA
                </span>
              </div>
              <div className="grid grid-cols-2 gap-1.5 h-2.5">
                <div className="bg-neutral-950 rounded-full overflow-hidden flex justify-end">
                  <div
                    className="bg-emerald-500 rounded-full transition-all duration-500"
                    style={{ width: `${(firstHalfGF / maxHalfGoals) * 100}%` }}
                  />
                </div>
                <div className="bg-neutral-950 rounded-full overflow-hidden">
                  <div
                    className="bg-rose-500 rounded-full transition-all duration-500"
                    style={{ width: `${(firstHalfGA / maxHalfGoals) * 100}%` }}
                  />
                </div>
              </div>
            </div>

            {/* 2nd Half */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="text-neutral-300 font-semibold">2nd Half (46&apos;–90&apos;+)</span>
                <span className="text-neutral-400">
                  <strong className="text-emerald-400">{secondHalfGF}</strong> GF /{" "}
                  <strong className="text-rose-400">{secondHalfGA}</strong> GA
                </span>
              </div>
              <div className="grid grid-cols-2 gap-1.5 h-2.5">
                <div className="bg-neutral-950 rounded-full overflow-hidden flex justify-end">
                  <div
                    className="bg-emerald-400 rounded-full transition-all duration-500"
                    style={{ width: `${(secondHalfGF / maxHalfGoals) * 100}%` }}
                  />
                </div>
                <div className="bg-neutral-950 rounded-full overflow-hidden">
                  <div
                    className="bg-rose-400 rounded-full transition-all duration-500"
                    style={{ width: `${(secondHalfGA / maxHalfGoals) * 100}%` }}
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5 pt-2">
              <div className="p-3 rounded-xl bg-neutral-950/80 border border-neutral-800">
                <span className="text-[10px] uppercase font-bold text-emerald-400">
                  Comeback Wins
                </span>
                <div className="text-xl font-black text-white mt-0.5">{comebackWins}</div>
                <span className="text-[10px] text-neutral-500">Trailed at HT, won FT</span>
              </div>
              <div className="p-3 rounded-xl bg-neutral-950/80 border border-neutral-800">
                <span className="text-[10px] uppercase font-bold text-rose-400">
                  Pts Dropped
                </span>
                <div className="text-xl font-black text-white mt-0.5">{pointsDroppedFromLeading}</div>
                <span className="text-[10px] text-neutral-500">From HT leads</span>
              </div>
            </div>
          </div>
        ) : (
          <div className="py-6 text-center text-xs text-neutral-500">
            Half-time splits unavailable for this feed.
          </div>
        )}

        {/* Betting / Tactical Indicators */}
        <div className="pt-3 border-t border-neutral-800 space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="text-neutral-400 flex items-center gap-1.5">
              <Activity className="w-3.5 h-3.5 text-emerald-400" /> Scored in
            </span>
            <span className="font-bold text-white">{stats.scoringConsistency}% of matches</span>
          </div>
          <div className="flex items-center justify-between text-xs">
            <span className="text-neutral-400">Over 2.5 Goals</span>
            <span className="font-bold text-cyan-400">{stats.over25Rate}%</span>
          </div>
          <div className="flex items-center justify-between text-xs">
            <span className="text-neutral-400">Both Teams Scored (BTTS)</span>
            <span className="font-bold text-amber-400">{stats.bttsRate}%</span>
          </div>
        </div>
      </div>
    </div>
  );
}
