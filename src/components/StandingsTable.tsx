"use client";

import React from "react";
import Image from "next/image";
import { StandingRow, Team } from "@/types/football";

interface StandingsTableProps {
  standings: StandingRow[];
  selectedTeam: Team | null;
  onSelectTeam: (team: Team) => void;
  leagueName: string;
}

export function StandingsTable({
  standings,
  selectedTeam,
  onSelectTeam,
  leagueName,
}: StandingsTableProps) {
  return (
    <div className="space-y-4 animate-in fade-in duration-300">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-black text-white tracking-tight">
            {leagueName} Standings
          </h2>
          <p className="text-xs text-neutral-400">
            Real-time league rankings, goal differential, and recent form
          </p>
        </div>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-neutral-800 bg-neutral-900/60 backdrop-blur-md">
        <table className="w-full text-left border-collapse text-xs sm:text-sm">
          <thead>
            <tr className="border-b border-neutral-800 text-[11px] uppercase font-bold text-neutral-400 bg-neutral-950/60">
              <th className="py-3 px-3 sm:px-4 w-12 text-center">Pos</th>
              <th className="py-3 px-3 sm:px-4">Club</th>
              <th className="py-3 px-2 text-center">P</th>
              <th className="py-3 px-2 text-center">W</th>
              <th className="py-3 px-2 text-center">D</th>
              <th className="py-3 px-2 text-center">L</th>
              <th className="py-3 px-2 text-center hidden md:table-cell">GF</th>
              <th className="py-3 px-2 text-center hidden md:table-cell">GA</th>
              <th className="py-3 px-2 text-center font-bold">GD</th>
              <th className="py-3 px-3 text-center font-extrabold text-emerald-400">PTS</th>
              <th className="py-3 px-3 text-center hidden lg:table-cell">Form</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-800/60">
            {standings.map((row) => {
              const isSelected = selectedTeam?.id === row.team.id;
              const pos = row.position;
              const isUCL = pos <= 4;
              const isUEL = pos === 5 || pos === 6;
              const isRelegation = pos >= standings.length - 2;

              const formPills = row.form ? row.form.split(",") : [];

              return (
                <tr
                  key={row.team.id}
                  onClick={() => onSelectTeam(row.team)}
                  className={`cursor-pointer transition-colors ${
                    isSelected
                      ? "bg-emerald-950/40 hover:bg-emerald-950/60 border-l-4 border-l-emerald-500"
                      : "hover:bg-neutral-800/40"
                  }`}
                >
                  {/* Position */}
                  <td className="py-3 px-3 text-center font-bold">
                    <span
                      className={`inline-flex items-center justify-center w-6 h-6 rounded-full text-xs ${
                        isUCL
                          ? "bg-blue-900/60 text-blue-300 font-extrabold"
                          : isUEL
                          ? "bg-amber-900/60 text-amber-300 font-extrabold"
                          : isRelegation
                          ? "bg-rose-900/60 text-rose-300 font-extrabold"
                          : "text-neutral-400"
                      }`}
                    >
                      {row.position}
                    </span>
                  </td>

                  {/* Team Crest & Name */}
                  <td className="py-3 px-3 sm:px-4">
                    <div className="flex items-center gap-2.5">
                      <div className="w-6 h-6 relative shrink-0 flex items-center justify-center">
                        {row.team.crest && (
                          <Image
                            src={row.team.crest}
                            alt={row.team.name}
                            width={22}
                            height={22}
                            className="object-contain max-h-full"
                            unoptimized
                          />
                        )}
                      </div>
                      <span
                        className={`font-semibold truncate max-w-[140px] sm:max-w-none ${
                          isSelected ? "text-emerald-400 font-bold" : "text-neutral-200"
                        }`}
                      >
                        {row.team.name}
                      </span>
                    </div>
                  </td>

                  {/* Played, Won, Draw, Lost */}
                  <td className="py-3 px-2 text-center text-neutral-300">{row.playedGames}</td>
                  <td className="py-3 px-2 text-center text-emerald-400 font-medium">{row.won}</td>
                  <td className="py-3 px-2 text-center text-amber-400 font-medium">{row.draw}</td>
                  <td className="py-3 px-2 text-center text-rose-400 font-medium">{row.lost}</td>

                  {/* GF, GA, GD */}
                  <td className="py-3 px-2 text-center text-neutral-400 hidden md:table-cell">
                    {row.goalsFor}
                  </td>
                  <td className="py-3 px-2 text-center text-neutral-400 hidden md:table-cell">
                    {row.goalsAgainst}
                  </td>
                  <td
                    className={`py-3 px-2 text-center font-bold ${
                      row.goalDifference > 0
                        ? "text-emerald-400"
                        : row.goalDifference < 0
                        ? "text-rose-400"
                        : "text-neutral-400"
                    }`}
                  >
                    {row.goalDifference > 0 ? `+${row.goalDifference}` : row.goalDifference}
                  </td>

                  {/* Points */}
                  <td className="py-3 px-3 text-center font-black text-white text-base">
                    {row.points}
                  </td>

                  {/* Form */}
                  <td className="py-3 px-3 text-center hidden lg:table-cell">
                    <div className="flex items-center justify-center gap-1">
                      {formPills.map((p, idx) => (
                        <span
                          key={idx}
                          className={`w-4 h-4 rounded text-[9px] font-extrabold flex items-center justify-center ${
                            p === "W"
                              ? "bg-emerald-500 text-neutral-950"
                              : p === "D"
                              ? "bg-amber-500 text-neutral-950"
                              : "bg-rose-500 text-white"
                          }`}
                        >
                          {p}
                        </span>
                      ))}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap items-center gap-4 text-xs text-neutral-400 pt-2 px-1">
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-blue-500" /> Champions League
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-amber-500" /> Europa League
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-rose-500" /> Relegation
        </div>
      </div>
    </div>
  );
}
