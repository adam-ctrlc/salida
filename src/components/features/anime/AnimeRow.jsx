import Image from "next/image";
import Link from "next/link";
import { getAnimeInfo } from "@/lib/format";
import { cn } from "@/lib/utils";

/**
 * Anime as a list row: poster, title and a line of details (the children).
 * @param {boolean} [props.large]  Wide picture on top instead, for the first in a ranking.
 */
export default function AnimeRow({ anime, large = false, children }) {
  const { title, poster } = getAnimeInfo(anime);
  const image = (large && anime.attributes?.posterImage?.large) || poster;

  return (
    <Link
      href={`/detail/${anime.id}`}
      className={cn(
        "group flex rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-violet-300",
        large ? "flex-col gap-3" : "items-center gap-4"
      )}
    >
      <span
        className={cn(
          "relative shrink-0 overflow-hidden bg-white/10",
          large ? "aspect-video w-full rounded-2xl md:aspect-[4/3]" : "h-20 w-14 rounded-xl"
        )}
      >
        {image && (
          <Image
            src={image}
            alt=""
            fill
            sizes={large ? "(max-width: 768px) 100vw, 320px" : "56px"}
            className={cn(
              "object-cover transition-transform duration-500 group-hover:scale-105",
              large && "object-[center_25%]"
            )}
          />
        )}
      </span>
      <span className="min-w-0 flex-1">
        <span
          className={cn(
            "line-clamp-2 font-bold leading-snug text-white transition-colors group-hover:text-violet-300",
            large ? "text-lg" : "text-sm"
          )}
        >
          {title}
        </span>
        <span className="mt-1.5 flex flex-wrap items-center gap-x-2.5 text-xs text-gray-400">
          {children}
        </span>
      </span>
    </Link>
  );
}
