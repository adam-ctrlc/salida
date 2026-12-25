import { useEffect } from "react";
import Link from "next/link";
import CheckIcon from "@material-symbols/svg-400/rounded/check_circle.svg";
import CheckFilledIcon from "@material-symbols/svg-400/rounded/check_circle-fill.svg";
import { formatDate, getAnimeInfo } from "@/lib/format";
import { SITE_NAME } from "@/lib/metadata";

export default function EpisodeInfo({ episode, anime, nextEpisode, isWatched, onWatchedChange }) {
  const pageTitle = episode && anime && `${getAnimeInfo(anime).title} Episode ${episode.attributes.number}`;

  // Switching episodes doesn't load a new page, so the tab's title follows here.
  useEffect(() => {
    if (pageTitle) document.title = `${pageTitle} | ${SITE_NAME}`;
  }, [pageTitle]);

  if (!episode || !anime) return null;

  const WatchedIcon = isWatched ? CheckFilledIcon : CheckIcon;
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
        {nextEpisode}
      </div>
      <button
        type="button"
        aria-pressed={isWatched}
        onClick={() => onWatchedChange(!isWatched)}
        className="mt-4 flex h-10 cursor-pointer items-center gap-2 rounded-full bg-white/10 pl-3 pr-5 text-sm font-bold text-white outline-none transition-colors hover:bg-white/20 focus-visible:ring-2 focus-visible:ring-violet-300"
      >
        <WatchedIcon className={isWatched ? "size-5 text-violet-300" : "size-5"} />
        {isWatched ? "Watched" : "Mark as Watched"}
      </button>
      <p className="mt-4 max-w-3xl whitespace-pre-line text-base leading-relaxed text-gray-300">
        {synopsis || "No description available for this episode."}
      </p>
    </div>
  );
}
