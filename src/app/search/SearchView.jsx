"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import AnimePaginatedList from "@/components/features/anime/AnimePaginatedList";
import AnimeListSkeleton from "@/components/features/anime/AnimeListSkeleton";
import { useAnimeLists } from "@/hooks/useAnimeLists";

const FILTERS = ["genre", "type", "year", "season", "status", "ageRating", "sortBy"];

function SearchResults() {
  const query = useSearchParams().get("q");
  const { popularAnime } = useAnimeLists(["popular"]);

  return (
    <AnimePaginatedList
      title={
        query ? (
          <>
            Results for <span className="text-violet-400">{query}</span>
          </>
        ) : (
          "Search Anime"
        )
      }
      description={query ? "Narrow it down with the filters below." : "Search by title, or browse with the filters below."}
      searchLabel="Search anime"
      endpoint="/search"
      filters={FILTERS}
      defaultSort="-userCount"
      keepQuery
      suggestions={popularAnime}
    />
  );
}

export default function SearchView() {
  return (
    <Suspense fallback={<AnimeListSkeleton title="Search Anime" description="Search by title, or browse with the filters below." />}>
      <SearchResults />
    </Suspense>
  );
}
