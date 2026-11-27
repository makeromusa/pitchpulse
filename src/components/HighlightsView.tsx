"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import { VideoHighlight, Team } from "@/types/football";
import { Play, Video, X, Sparkles, AlertCircle } from "lucide-react";

interface HighlightsViewProps {
  selectedTeam: Team;
  seasonYear: number;
}

export function HighlightsView({ selectedTeam, seasonYear }: HighlightsViewProps) {
  const [videos, setVideos] = useState<VideoHighlight[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeVideoId, setActiveVideoId] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;
    setLoading(true);

    fetch(
      `/api/highlights?team=${encodeURIComponent(selectedTeam.name)}&season=${seasonYear}`
    )
      .then((res) => res.json())
      .then((data) => {
        if (isMounted) {
          setVideos(data.videos || []);
          setLoading(false);
        }
      })
      .catch((err) => {
        console.error("Failed to load highlights:", err);
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [selectedTeam.name, seasonYear]);

  return (
    <div className="space-y-4 animate-in fade-in duration-300">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h2 className="text-xl font-black text-white tracking-tight flex items-center gap-2">
            <Video className="w-5 h-5 text-rose-500" /> {selectedTeam.name} Match Recaps & Highlights
          </h2>
          <p className="text-xs text-neutral-400">
            Official matchday footage, goal compilations, and tactical recaps
          </p>
        </div>

        <div className="text-[11px] text-neutral-400 flex items-center gap-1.5 bg-neutral-900 px-3 py-1.5 rounded-xl border border-neutral-800 self-start">
          <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
          <span>Matchday Video Archive</span>
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-60 rounded-2xl bg-neutral-900 border border-neutral-800 animate-pulse"
            />
          ))}
        </div>
      ) : videos.length === 0 ? (
        <div className="p-12 text-center rounded-2xl bg-neutral-900/40 border border-neutral-800">
          <p className="text-sm text-neutral-400">No highlights found for this club.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {videos.map((v) => (
            <div
              key={v.id}
              onClick={() => setActiveVideoId(v.id)}
              className="group cursor-pointer rounded-2xl overflow-hidden bg-neutral-900/80 border border-neutral-800 hover:border-neutral-700 transition hover:-translate-y-1 shadow-lg"
            >
              {/* Thumbnail Container */}
              <div className="relative aspect-video w-full bg-neutral-950 overflow-hidden">
                <Image
                  src={v.thumbnail}
                  alt={v.title}
                  fill
                  className="object-cover group-hover:scale-105 transition duration-300"
                  unoptimized
                />
                <div className="absolute inset-0 bg-black/30 group-hover:bg-black/10 transition" />
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-12 h-12 rounded-full bg-rose-600/90 text-white flex items-center justify-center shadow-lg group-hover:scale-110 group-hover:bg-rose-500 transition">
                    <Play className="w-5 h-5 ml-0.5 fill-white" />
                  </div>
                </div>
              </div>

              {/* Title & Metadata */}
              <div className="p-4">
                <h3 className="text-xs sm:text-sm font-bold text-white line-clamp-2 leading-snug group-hover:text-emerald-400 transition">
                  {v.title}
                </h3>
                <p className="text-[11px] text-neutral-400 mt-2 font-medium">
                  {v.channelTitle}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Video Modal Player */}
      {activeVideoId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-md p-4 animate-in fade-in duration-200">
          <div className="relative w-full max-w-4xl bg-neutral-950 rounded-2xl border border-neutral-800 overflow-hidden shadow-2xl">
            <div className="flex items-center justify-between p-3 border-b border-neutral-800 bg-neutral-900">
              <span className="text-xs font-bold text-neutral-300">
                Official YouTube Highlight Player
              </span>
              <button
                onClick={() => setActiveVideoId(null)}
                className="p-1 rounded-full bg-neutral-800 text-neutral-400 hover:text-white transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="relative aspect-video w-full">
              <iframe
                src={`https://www.youtube.com/embed/${activeVideoId}?autoplay=1`}
                title="Match Highlight"
                className="w-full h-full border-0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
