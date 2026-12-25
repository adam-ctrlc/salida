"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import StarIcon from "@material-symbols/svg-400/rounded/star-fill.svg";
import { getAnimeInfo } from "@/lib/format";

/**
 * @param {string} [props.href]   Defaults to the anime's detail page.
 * @param {ReactNode} [props.meta]    Replaces the rating, type and episode count.
 * @param {ReactNode} [props.action]  Button beside the title.
 */
export default function AnimeCard({ anime, href = `/detail/${anime?.id}`, meta, action }) {
  const [imgError, setImgError] = useState(false);

  if (!anime || !anime.attributes) {
    return null;
  }

  const { title, rating, year, poster, showType, episodeCount } = getAnimeInfo(anime);
  const { synopsis } = anime.attributes;

  return (
    <div className="group relative flex flex-col gap-2">
      <Link
        href={href}
        className="relative block w-full aspect-[2/3] overflow-hidden rounded-2xl bg-gray-900 ring-1 ring-white/10 transition-all duration-300 outline-none group-hover:ring-2 group-hover:ring-violet-500 focus-visible:ring-2 focus-visible:ring-violet-500"
      >
        {!imgError && poster ? (
          <Image
            src={poster}
            alt={title}
            fill
            priority={anime.priority}
            sizes="(max-width: 640px) 50vw, (max-width: 768px) 33vw, (max-width: 1280px) 20vw, 14vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
            onError={() => {
              setImgError(true);
            }}
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-dots text-[10px] text-gray-600">
            No image
          </div>
        )}

        {/* Details revealed on hover or keyboard focus */}
        <div className="absolute inset-0 flex flex-col justify-end gap-2 bg-black/80 p-3 opacity-0 transition-opacity duration-300 group-focus-within:opacity-100 group-hover:opacity-100">
          {year && <p className="text-[11px] font-bold text-violet-300">{year}</p>}
          {synopsis && (
            <p className="line-clamp-4 text-[11px] leading-relaxed text-gray-200">{synopsis}</p>
          )}
          <span className="translate-y-2 rounded-full bg-violet-600 py-1.5 text-center text-xs font-bold text-white transition-transform duration-300 group-focus-within:translate-y-0 group-hover:translate-y-0">
            View Details
          </span>
        </div>
      </Link>

      <div className="flex items-start gap-1 px-0.5">
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <Link href={href}>
            <h3
              className="line-clamp-1 text-sm font-semibold text-white transition-colors group-hover:text-violet-300 md:text-[13px]"
              title={title}
            >
              {title}
            </h3>
          </Link>
          <div className="flex items-center gap-1.5 text-xs font-medium text-gray-400 md:text-[11px]">
            {meta ?? (
              <>
                {rating && (
                  <span className="flex items-center gap-1 font-bold text-white">
                    <StarIcon className="size-3 text-yellow-400" />
                    {rating}
                  </span>
                )}
                {showType && <span className="capitalize">{showType}</span>}
                {episodeCount && <span>{episodeCount} eps</span>}
              </>
            )}
          </div>
        </div>
        {action}
      </div>
    </div>
  );
}
