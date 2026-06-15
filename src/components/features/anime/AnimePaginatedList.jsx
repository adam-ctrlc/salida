"use client";

import { useEffect, useRef } from "react";
import { useSearchParams } from "next/navigation";
import AnimeCard from "./AnimeCard";
import AnimeGrid from "./AnimeGrid";
import AnimeCardSkeleton from "./AnimeCardSkeleton";
import Pagination from "@/components/ui/Pagination";
import ErrorDisplay from "@/components/status/ErrorDisplay";
import { useApi } from "@/hooks/useApi";
import { getAnimeList } from "@/lib/anime-service";

export default function AnimePaginatedList({
  title,
  endpoint,
  apiParams = {},
  itemsPerPage = 20,
}) {
  const searchParams = useSearchParams();
  const pageParam = searchParams.get("page");
  const currentPage = parseInt(pageParam || "1", 10);

  const apiParamsString = JSON.stringify(apiParams);

  const { data, loading, error, refetch } = useApi(
    () => getAnimeList({ endpoint, apiParams, page: currentPage, itemsPerPage }),
    [endpoint, apiParamsString, currentPage, itemsPerPage],
    { initialData: { items: [], totalPages: 1 } }
  );

  const animeList = data.items;
  const pagination = {
    currentPage,
    totalPages: data.totalPages,
    hasNextPage: currentPage < data.totalPages,
    hasPreviousPage: currentPage > 1,
  };

  // Show skeletons on any load — initial or page change — so a pagination
  // click gives immediate feedback instead of a frozen-feeling delay.
  const showLoadingState = loading;

  // Scroll back to the top when the page changes (pagination sits at the bottom).
  const mounted = useRef(false);
  useEffect(() => {
    if (mounted.current) {
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      mounted.current = true;
    }
  }, [currentPage]);

  return (
    <div className="min-h-screen bg-transparent py-24 md:py-32">
      <div className="container mx-auto px-4">
        <h1 className="text-3xl md:text-5xl font-black text-white mb-12 tracking-tight">
          {title}
        </h1>

        {showLoadingState ? (
          <AnimeGrid>
            {Array.from({ length: 16 }).map((_, index) => (
              <AnimeCardSkeleton key={index} />
            ))}
          </AnimeGrid>
        ) : error ? (
          <ErrorDisplay title="Error" message={error} retryAction={refetch} />
        ) : (
          <>
            <AnimeGrid>
              {animeList.map((anime, index) => (
                <AnimeCard
                  key={anime.id}
                  anime={{ ...anime, priority: index < 8 }}
                />
              ))}
            </AnimeGrid>

            <Pagination
              currentPage={pagination.currentPage}
              totalPages={pagination.totalPages}
              hasNextPage={pagination.hasNextPage}
              hasPreviousPage={pagination.hasPreviousPage}
            />
          </>
        )}
      </div>
    </div>
  );
}
