"use client";

import React from "react";
import Image from "next/image";
import { Scorer } from "@/types/football";
import { Flame, Medal, Award } from "lucide-react";

interface TopScorersViewProps {
  scorers: Scorer[];
  leagueName: string;
}

export function TopScorersView({ scorers, leagueName }: TopScorersViewProps) {
  return (
    <div className="space-y-4 animate-in fade-in duration-300">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-black text-white tracking-tight flex items-center gap-2">
            <Flame className="w-5 h-5 text-amber-500" /> {leagueName} Golden Boot Race
          </h2>
          <p className="text-xs text-neutral-400">
            Top 10 lethal goalscorers and assist creators of the campaign
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {scorers.slice(0, 10).map((s, idx) => {
          const rank = idx + 1;
          const isTop3 = rank <= 3;

          return (
            <div
              key={s.player.id || idx}
              className={`p-4 rounded-2xl border transition flex items-center justify-between ${
                rank === 1
                  ? "bg-gradient-to-r from-amber-950/40 via-neutral-900 to-neutral-900 border-amber-500/40 shadow-lg shadow-amber-500/10"
                  : isTop3
                  ? "bg-neutral-900/80 border-neutral-700"
                  : "bg-neutral-900/50 border-neutral-800"
              }`}
            >
              <div className="flex items-center gap-4">
                {/* Rank number */}
                <div
                  className={`w-8 h-8 rounded-xl flex items-center justify-center font-black text-sm shrink-0 ${
                    rank === 1
                      ? "bg-amber-400 text-neutral-950"
                      : rank === 2
                      ? "bg-slate-300 text-neutral-950"
                      : rank === 3
                      ? "bg-amber-700 text-white"
                      : "bg-neutral-800 text-neutral-400"
                  }`}
                >
                  {rank}
                </div>

                {/* Team Crest & Player Info */}
                <div className="flex items-center gap-3">
                  <div className="w-7 h-7 relative flex items-center justify-center">
                    {s.team?.crest && (
                      <Image
                        src={s.team.crest}
                        alt={s.team.name}
                        width={24}
                        height={24}
                        className="object-contain"
                        unoptimized
                      />
                    )}
                  </div>
                  <div>
                    <h3 className="text-sm font-extrabold text-white leading-tight">
                      {s.player.name}
                    </h3>
                    <p className="text-xs text-neutral-400">
                      {s.team.name} • <span className="text-neutral-500">{s.player.nationality}</span>
                    </p>
                  </div>
                </div>
              </div>

              {/* Goals & Assists */}
              <div className="text-right">
                <div className="text-xl font-black text-amber-400">
                  ⚽ {s.goals}
                </div>
                <div className="text-[11px] text-neutral-400">
                  {s.assists ? `${s.assists} assists` : "Goals only"}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
