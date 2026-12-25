"use client";

import Link from "next/link";
import ChevronRight from "@material-symbols/svg-400/rounded/chevron_right.svg";
import Film from "@material-symbols/svg-400/rounded/movie.svg";
import AnimeCard from "./AnimeCard";
import AnimeCardSkeleton from "./AnimeCardSkeleton";
import { ANIME_GRID_CLASS } from "./AnimeGrid";
import SectionHeading from "@/components/ui/SectionHeading";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

// 5 per row, 10 in total. Phones show 3 per row and drop the 10th so no row has a gap.
const GRID_CLASS =
  "grid grid-cols-3 gap-3 sm:grid-cols-5 md:gap-4 max-sm:[&>:nth-child(10)]:hidden";
const CARD_COUNT = 10;

// For full-width pages: the same cards per row as the list pages, cut to one full
// row (two on phones and small tablets, where a row holds few cards).
const SINGLE_ROW_CLASS = cn(
  ANIME_GRID_CLASS,
  "max-sm:[&>:nth-child(n+7)]:hidden sm:max-md:[&>:nth-child(n+9)]:hidden lg:max-xl:[&>:nth-child(n+7)]:hidden xl:max-2xl:[&>:nth-child(n+8)]:hidden 2xl:[&>:nth-child(n+9)]:hidden"
);

export default function AnimeSection({
  title,
  animeList,
  viewMoreLink,
  loading,
  className,
  singleRow = false,
}) {
  const showLoadingPlaceholders =
    loading && (!animeList || animeList.length === 0);

  return (
    <section className={className}>
      <SectionHeading
        title={title}
        action={
          viewMoreLink && (
            <Button
              asChild
              variant="ghost"
              className="h-9 gap-1.5 rounded-full px-3 text-sm font-bold text-violet-300 hover:bg-white/10 hover:text-white"
            >
              <Link href={viewMoreLink}>
                View all
                <ChevronRight className="h-4 w-4" />
              </Link>
            </Button>
          )
        }
      />

      <div className={singleRow ? SINGLE_ROW_CLASS : GRID_CLASS}>
        {showLoadingPlaceholders ? (
          Array.from({ length: CARD_COUNT }).map((_, index) => (
            <AnimeCardSkeleton key={index} />
          ))
        ) : animeList && animeList.length > 0 ? (
          animeList.slice(0, CARD_COUNT).map((anime) => (
            <AnimeCard key={anime.id} anime={anime} />
          ))
        ) : (
          <div className="col-span-full flex flex-col items-center justify-center rounded-2xl border border-white/5 bg-dots py-24 opacity-50">
            <Film className="mb-4 h-24 w-24 text-gray-700" />
            <p className="text-lg font-bold text-gray-400">
              No anime found in this category.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
