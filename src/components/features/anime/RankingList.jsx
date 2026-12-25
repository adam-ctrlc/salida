"use client";

import Link from "next/link";
import StarIcon from "@material-symbols/svg-400/rounded/star-fill.svg";
import SectionHeading from "@/components/ui/SectionHeading";
import { Skeleton } from "@/components/ui/skeleton";
import { getAnimeInfo } from "@/lib/format";
import { cn } from "@/lib/utils";
import AnimeRow from "./AnimeRow";

// Ranked list for the right column: #1 gets a large picture, the rest are compact rows.
export default function RankingList({ title, href, items = [], count = 10, loading, className }) {
  const ranked = items.slice(0, count);

  return (
    <section className={className}>
      <SectionHeading
        title={title}
        action={
          <Link href={href} className="flex h-9 items-center text-sm font-bold text-violet-300 hover:text-white">
            View all
          </Link>
        }
      />

      {loading && ranked.length === 0 ? (
        <div className="flex flex-col gap-4">
          <Skeleton className="aspect-[4/3] w-full rounded-2xl" />
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="flex items-center gap-4">
              <Skeleton className="h-20 w-14 shrink-0 rounded-xl" />
              <div className="flex flex-1 flex-col gap-2">
                <Skeleton className="h-3.5 w-4/5" />
                <Skeleton className="h-3 w-1/2" />
              </div>
            </div>
          ))}
        </div>
      ) : ranked.length === 0 ? (
        <p className="py-8 text-sm text-gray-400">Nothing here yet.</p>
      ) : (
        <ol className="flex flex-col gap-4">
          {ranked.map((anime, index) => {
            const { rating, showType } = getAnimeInfo(anime);
            return (
              // Five are enough once the column stacks under the cards.
              <li key={anime.id} className={cn(index >= 5 && "hidden xl:block")}>
                <AnimeRow anime={anime} large={index === 0}>
                  <span className="font-black text-violet-400">#{index + 1}</span>
                  {rating && (
                    <span className="flex items-center gap-1 font-bold text-gray-200">
                      <StarIcon className="size-3.5 text-yellow-400" />
                      {rating}
                    </span>
                  )}
                  {showType && <span className="capitalize">{showType}</span>}
                </AnimeRow>
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}
