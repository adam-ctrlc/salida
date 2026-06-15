"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { PlayCircleIcon, StarIcon } from "@heroicons/react/24/solid";
import { cn } from "@/lib/utils";
import { showTypeBadgeClass } from "@/lib/show-type";

export default function AnimeCard({ anime }) {
  const [imgError, setImgError] = useState(false);

  if (!anime || !anime.attributes) {
    return null;
  }

  const title =
    anime.attributes.titles?.en ||
    anime.attributes.titles?.en_jp ||
    anime.attributes.canonicalTitle;
  const imageUrl =
    anime.attributes.posterImage?.small || anime.attributes.posterImage?.tiny;
  const rating = anime.attributes.averageRating
    ? (parseFloat(anime.attributes.averageRating) / 10).toFixed(1)
    : "N/A";
  const episodeCount = anime.attributes.episodeCount;
  const showType = anime.attributes.showType;
  const year = anime.attributes.startDate
    ? new Date(anime.attributes.startDate).getFullYear()
    : null;

  return (
    <div className="group relative flex flex-col gap-2">
      <Link
        href={`/detail/${anime.id}`}
        className="relative block w-full aspect-[2/3] overflow-hidden rounded-lg bg-gray-900 ring-1 ring-white/10 transition-all duration-300 group-hover:-translate-y-1 group-hover:ring-purple-500/50 group-hover:shadow-xl group-hover:shadow-purple-950/50"
      >
        {!imgError && imageUrl ? (
          <Image
            src={imageUrl}
            alt={title || "Anime Poster"}
            fill
            priority={anime.priority}
            sizes="(max-width: 640px) 33vw, (max-width: 768px) 25vw, (max-width: 1024px) 16vw, (max-width: 1536px) 14vw, 12vw"
            className="object-cover transition-transform duration-500 group-hover:scale-110"
            onError={() => {
              setImgError(true);
            }}
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-dots text-[10px] text-gray-600">
            No image
          </div>
        )}

        {/* Permanent depth gradient at the bottom */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-black/90 via-black/30 to-transparent" />

        {/* Hover darkening + sheen sweep */}
        <div className="pointer-events-none absolute inset-0 bg-purple-950/20 opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute inset-y-0 -left-1/3 w-1/3 bg-gradient-to-r from-transparent via-white/20 to-transparent opacity-0 group-hover:opacity-100 group-hover:animate-sheen" />
        </div>

        {/* Play button on hover */}
        {!imgError && imageUrl && (
          <div className="absolute inset-0 flex items-center justify-center opacity-0 transition-all duration-300 group-hover:opacity-100">
            <div className="scale-90 rounded-full bg-purple-600/90 p-2.5 text-white shadow-lg shadow-purple-900/50 backdrop-blur-sm transition-transform duration-300 group-hover:scale-100">
              <PlayCircleIcon className="h-6 w-6" />
            </div>
          </div>
        )}

        {/* Rating badge */}
        {rating !== "N/A" && (
          <div className="absolute right-1.5 top-1.5 flex items-center gap-1 rounded-md border border-white/10 bg-black/70 px-1.5 py-0.5 text-[10px] font-bold text-white backdrop-blur-md">
            <StarIcon className="h-3 w-3 text-yellow-400" />
            <span>{rating}</span>
          </div>
        )}

        {/* Type pill — colored uniquely per show type */}
        {showType && (
          <div
            className={cn(
              "absolute left-1.5 top-1.5 rounded-md border px-1.5 py-0.5 text-[9px] font-black uppercase tracking-wider backdrop-blur-md",
              showTypeBadgeClass(showType)
            )}
          >
            {showType}
          </div>
        )}

        {/* Meta row revealed on hover */}
        <div className="absolute inset-x-0 bottom-0 flex translate-y-2 items-center justify-between gap-2 p-2 text-[10px] font-semibold text-gray-300 opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
          <span>{year || ""}</span>
          {episodeCount ? <span>{episodeCount} eps</span> : null}
        </div>
      </Link>

      <div className="flex flex-col gap-0.5 px-0.5">
        <Link href={`/detail/${anime.id}`}>
          <h3
            className="line-clamp-1 text-xs font-semibold text-white transition-colors group-hover:text-purple-400 sm:text-[13px]"
            title={title}
          >
            {title || "Untitled Anime"}
          </h3>
        </Link>
        <div className="flex items-center gap-1.5 text-[10px] font-medium text-gray-500">
          {showType && <span className="uppercase">{showType}</span>}
          {showType && episodeCount && (
            <span className="h-0.5 w-0.5 rounded-full bg-gray-600" />
          )}
          {episodeCount && <span>{episodeCount} EPS</span>}
        </div>
      </div>
    </div>
  );
}
