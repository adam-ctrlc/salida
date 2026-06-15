"use client";

import { useState } from "react";
import Image from "next/image";
import { Play, Search, LayoutGrid, List, Hash } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/shadcn-select";

export default function EpisodeSelector({
  episodes,
  currentEpisodeId,
  onSelectEpisode,
  anime,
}) {
  const [searchQuery, setSearchQuery] = useState("");
  const [imgErrors, setImgErrors] = useState({});
  const [viewMode, setViewMode] = useState("list");

  // Group episodes by season; show a season picker only when there's more than one.
  const seasons = [
    ...new Set(
      (episodes || [])
        .map((e) => e.attributes.seasonNumber)
        .filter((s) => s != null)
    ),
  ].sort((a, b) => a - b);
  const hasMultipleSeasons = seasons.length > 1;
  const initialSeason =
    (episodes || []).find((e) => e.id === currentEpisodeId)?.attributes
      ?.seasonNumber ?? seasons[0];
  const [selectedSeason, setSelectedSeason] = useState(
    initialSeason != null ? String(initialSeason) : ""
  );

  if (!episodes || episodes.length === 0) {
    return (
      <div className="rounded-lg bg-gray-800 p-6">
        <h3 className="mb-4 text-lg font-semibold text-white">Episodes</h3>
        <p className="py-4 text-center text-gray-400">
          No episodes available for this anime.
        </p>
      </div>
    );
  }

  const seasonEpisodes = hasMultipleSeasons
    ? episodes.filter(
        (e) => String(e.attributes.seasonNumber) === selectedSeason
      )
    : episodes;

  const filteredEpisodes = seasonEpisodes.filter((episode) => {
    const title =
      episode.attributes.canonicalTitle ||
      `Episode ${episode.attributes.number}`;
    const episodeNumber = episode.attributes.number?.toString() || "";

    return (
      title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      episodeNumber.includes(searchQuery)
    );
  });

  const handleImageError = (episodeId) => {
    setImgErrors((prev) => ({ ...prev, [episodeId]: true }));
  };

  const viewModes = [
    { key: "list", icon: List },
    { key: "numbers", icon: Hash },
    { key: "grid", icon: LayoutGrid },
  ];

  return (
    <div className="flex h-full flex-col bg-transparent">
      <div className="border-b border-white/5 p-3.5">
        <div className="mb-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="h-6 w-1.5 rounded-full bg-gradient-to-b from-purple-400 to-purple-700 shadow-[0_0_10px_rgba(168,85,247,0.6)]" />
            <h3 className="text-base font-black tracking-tight text-white">
              Episodes
            </h3>
            <span className="rounded-md bg-white/10 px-1.5 py-0.5 text-[10px] font-bold text-gray-400">
              {seasonEpisodes.length}
            </span>
          </div>

          <div className="flex gap-1 rounded-lg border border-white/5 bg-white/5 p-1">
            {viewModes.map(({ key, icon: Icon }) => (
              <Button
                key={key}
                variant="ghost"
                size="icon"
                onClick={() => setViewMode(key)}
                className={`h-7 w-7 rounded-md transition-all ${
                  viewMode === key
                    ? "bg-purple-600 text-white hover:bg-purple-600"
                    : "text-gray-400 hover:bg-white/5 hover:text-white"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
              </Button>
            ))}
          </div>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" />
          <label htmlFor="episode-search" className="sr-only">
            Search episodes
          </label>
          <Input
            id="episode-search"
            name="episode-search"
            className="h-9 rounded-lg border-white/5 bg-white/5 pl-9 text-sm focus-visible:ring-purple-500/50"
            placeholder="Search episodes..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        {/* Season picker — only when the show spans more than one season */}
        {hasMultipleSeasons && (
          <Select value={selectedSeason} onValueChange={setSelectedSeason}>
            <SelectTrigger className="mt-3 h-9 w-full rounded-lg border-white/5 bg-white/5 text-sm text-white focus-visible:ring-purple-500/50">
              <SelectValue placeholder="Select season" />
            </SelectTrigger>
            <SelectContent className="border-white/10 bg-[#121212] text-white">
              {seasons.map((s) => (
                <SelectItem
                  key={s}
                  value={String(s)}
                  className="text-gray-200 focus:bg-white/10 focus:text-white"
                >
                  Season {s}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
      </div>

      <div className="custom-scrollbar max-h-[560px] flex-1 overflow-y-auto">
        {filteredEpisodes.length === 0 ? (
          <p className="p-4 text-center text-sm text-gray-400">
            No episodes match your search.
          </p>
        ) : viewMode === "numbers" ? (
          /* Compact number grid — densest view for long series */
          <div className="grid grid-cols-5 gap-1.5 p-3">
            {filteredEpisodes.map((episode) => {
              const isCurrentEpisode = episode.id === currentEpisodeId;
              const episodeNumber = episode.attributes.number;
              return (
                <button
                  key={episode.id}
                  onClick={() => onSelectEpisode(episodeNumber)}
                  title={
                    episode.attributes.canonicalTitle ||
                    `Episode ${episodeNumber}`
                  }
                  className={`flex aspect-square items-center justify-center rounded-lg text-sm font-bold transition-all ${
                    isCurrentEpisode
                      ? "bg-purple-600 text-white shadow-lg shadow-purple-900/40"
                      : "bg-white/5 text-gray-300 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  {episodeNumber}
                </button>
              );
            })}
          </div>
        ) : viewMode === "list" ? (
          <ul className="divide-y divide-white/5">
            {filteredEpisodes.map((episode) => {
              const isCurrentEpisode = episode.id === currentEpisodeId;
              const episodeNumber = episode.attributes.number;
              const title =
                episode.attributes.canonicalTitle || `Episode ${episodeNumber}`;
              const thumbnail =
                episode.attributes.thumbnail?.original ||
                anime.attributes.posterImage?.small;
              const hasImgError = imgErrors[episode.id];

              return (
                <li
                  key={episode.id}
                  className={`group flex cursor-pointer items-center gap-3 px-3 py-2 transition-all duration-200 ${
                    isCurrentEpisode
                      ? "bg-purple-600/10"
                      : "hover:bg-white/5"
                  }`}
                  onClick={() => onSelectEpisode(episode.attributes.number)}
                >
                  <div className="relative aspect-video w-20 flex-shrink-0 overflow-hidden rounded-md border border-white/5">
                    {thumbnail && !hasImgError ? (
                      <Image
                        src={thumbnail}
                        alt={title}
                        fill
                        sizes="80px"
                        className="object-cover transition-transform duration-500 group-hover:scale-110"
                        onError={() => handleImageError(episode.id)}
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-gray-800">
                        <span className="text-[8px] uppercase text-gray-500">
                          No img
                        </span>
                      </div>
                    )}

                    {isCurrentEpisode && (
                      <div className="absolute inset-0 flex items-center justify-center bg-purple-600/40 backdrop-blur-[1px]">
                        <Play className="h-4 w-4 fill-white text-white" />
                      </div>
                    )}
                  </div>

                  <div className="flex min-w-0 flex-grow flex-col justify-center gap-0.5">
                    <div className="flex items-center gap-1.5">
                      <span
                        className={`rounded px-1 py-0.5 text-[9px] font-black ${
                          isCurrentEpisode
                            ? "bg-purple-600 text-white"
                            : "bg-white/10 text-gray-400"
                        }`}
                      >
                        {episodeNumber}
                      </span>
                      <h4
                        className={`truncate text-xs font-bold ${
                          isCurrentEpisode
                            ? "text-purple-400"
                            : "text-gray-300 group-hover:text-white"
                        }`}
                      >
                        {title}
                      </h4>
                    </div>
                    {episode.attributes.airdate && (
                      <p className="text-[9px] text-gray-500">
                        {new Date(episode.attributes.airdate).toLocaleDateString(
                          undefined,
                          { year: "numeric", month: "short", day: "numeric" }
                        )}
                      </p>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        ) : (
          <div className="grid grid-cols-2 gap-3 p-3">
            {filteredEpisodes.map((episode) => {
              const isCurrentEpisode = episode.id === currentEpisodeId;
              const episodeNumber = episode.attributes.number;
              const title =
                episode.attributes.canonicalTitle || `Episode ${episodeNumber}`;
              const thumbnail =
                episode.attributes.thumbnail?.original ||
                anime.attributes.posterImage?.small;
              const hasImgError = imgErrors[episode.id];

              return (
                <div
                  key={episode.id}
                  className={`group relative aspect-video cursor-pointer overflow-hidden rounded-xl border bg-white/5 transition-all ${
                    isCurrentEpisode
                      ? "border-purple-500 ring-1 ring-purple-500"
                      : "border-white/5 hover:border-white/10"
                  }`}
                  onClick={() => onSelectEpisode(episode.attributes.number)}
                >
                  {thumbnail && !hasImgError ? (
                    <Image
                      src={thumbnail}
                      alt={title}
                      fill
                      sizes="(max-width: 640px) 50vw, 25vw"
                      className="object-cover transition-transform duration-500 group-hover:scale-110"
                      onError={() => handleImageError(episode.id)}
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-gray-800" />
                  )}

                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />

                  <div className="absolute inset-x-2 bottom-2">
                    <div className="flex items-center gap-1.5">
                      <span className="rounded bg-purple-600 px-1 py-0.5 text-[10px] font-black text-white">
                        EP {episodeNumber}
                      </span>
                      <h4 className="truncate text-[10px] font-bold text-white drop-shadow-md">
                        {title}
                      </h4>
                    </div>
                  </div>

                  {isCurrentEpisode && (
                    <div className="absolute inset-0 flex items-center justify-center bg-purple-600/20">
                      <Play className="h-8 w-8 fill-white text-white" />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
