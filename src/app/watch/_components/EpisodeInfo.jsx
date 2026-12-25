import Link from "next/link";
import { formatDate, getAnimeInfo } from "@/lib/format";

export default function EpisodeInfo({ episode, anime }) {
  if (!episode || !anime) return null;

  const { canonicalTitle, synopsis, airdate, length, number } = episode.attributes;

  return (
    <div>
      <Link
        href={`/detail/${anime.id}`}
        className="text-base font-bold text-violet-300 transition-colors hover:text-white"
      >
        {getAnimeInfo(anime).title}
      </Link>
      <h1 className="mt-1 text-balance break-words text-2xl font-black leading-tight tracking-tight text-white md:text-4xl">
        {canonicalTitle || `Episode ${number}`}
      </h1>
      <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm font-medium text-gray-400">
        <span>Episode {number}</span>
        {airdate && (
          <span>
            {formatDate(airdate, "long")}
          </span>
        )}
        {length && <span>{length} min</span>}
      </div>
      <p className="mt-4 max-w-3xl whitespace-pre-line text-base leading-relaxed text-gray-300">
        {synopsis || "No description available for this episode."}
      </p>
    </div>
  );
}
