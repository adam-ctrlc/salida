"use client";

import Image from "next/image";
import Link from "next/link";
import CloseIcon from "@material-symbols/svg-400/rounded/close.svg";
import IconButton from "@/components/ui/IconButton";
import SectionHeading from "@/components/ui/SectionHeading";
import { removeProgress, useProgress } from "@/hooks/useSavedItems";
import { getAnimeInfo } from "@/lib/format";

/** Episodes started in this browser. Shows nothing until there is one. */
export default function ContinueWatching() {
  const items = useProgress();
  if (!items?.length) return null;

  return (
    <section>
      <SectionHeading title="Continue Watching" />
      <ul className="custom-scrollbar -m-1 flex snap-x gap-4 overflow-x-auto p-1 pb-3">
        {items.map(({ anime, episode, image, time, duration }) => {
          const { title, poster } = getAnimeInfo(anime);
          const minutesLeft = Math.ceil((duration - time) / 60);
          return (
            <li key={anime.id} className="w-44 shrink-0 snap-start sm:w-56">
              <Link
                href={`/watch/${anime.id}/${episode}`}
                aria-label={`Continue ${title}, Episode ${episode}`}
                className="group relative block aspect-video overflow-hidden rounded-xl bg-white/10 outline-none focus-visible:ring-2 focus-visible:ring-violet-300"
              >
                {(image || poster) && (
                  <Image
                    src={image || poster}
                    alt=""
                    fill
                    sizes="224px"
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                )}
                <span className="absolute inset-x-0 bottom-0 h-1 bg-black/60">
                  <span
                    className="block h-full bg-violet-500"
                    style={{ width: `${Math.min(100, (time / duration) * 100)}%` }}
                  />
                </span>
              </Link>
              <div className="mt-2 flex items-start gap-1">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold text-white" title={title}>
                    {title}
                  </p>
                  <p className="mt-0.5 truncate text-xs text-gray-400">
                    Episode {episode}
                    {time > 0 && `, ${minutesLeft} min left`}
                  </p>
                </div>
                <IconButton
                  icon={CloseIcon}
                  label="Remove"
                  onClick={() => removeProgress(anime.id)}
                  className="size-8 shrink-0 cursor-pointer text-gray-400"
                  iconClassName="size-5"
                />
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
