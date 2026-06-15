"use client";

import Link from "next/link";
import { ChevronRight, Film } from "lucide-react";
import AnimeCard from "./AnimeCard";
import AnimeGrid from "./AnimeGrid";
import AnimeCardSkeleton from "./AnimeCardSkeleton";
import SectionHeading from "@/components/ui/SectionHeading";
import { Button } from "@/components/ui/button";

export default function AnimeSection({
  title,
  animeList,
  viewMoreLink,
  loading,
  className,
}) {
  const showLoadingPlaceholders =
    loading && (!animeList || animeList.length === 0);

  return (
    <section className={`container mx-auto px-4 ${className || ""}`}>
      <SectionHeading
        title={title}
        action={
          viewMoreLink && (
            <Button
              asChild
              variant="ghost"
              className="h-9 gap-1.5 rounded-xl px-3 text-sm font-bold text-purple-400 hover:bg-purple-400/10 hover:text-purple-300"
            >
              <Link href={viewMoreLink}>
                View all
                <ChevronRight className="h-4 w-4" />
              </Link>
            </Button>
          )
        }
      />

      <AnimeGrid>
        {showLoadingPlaceholders ? (
          Array.from({ length: 8 }).map((_, index) => (
            <AnimeCardSkeleton key={index} />
          ))
        ) : animeList && animeList.length > 0 ? (
          animeList.map((anime, index) => (
            <AnimeCard key={anime.id} anime={{ ...anime, priority: index < 8 }} />
          ))
        ) : (
          <div className="col-span-full flex flex-col items-center justify-center rounded-2xl border border-white/5 bg-dots py-24 opacity-50">
            <Film className="mb-4 h-24 w-24 text-gray-700" />
            <p className="text-lg font-bold text-gray-400">
              No anime found in this category.
            </p>
          </div>
        )}
      </AnimeGrid>
    </section>
  );
}
