import { Suspense } from "react";
import AnimePaginatedList from "@/components/features/anime/AnimePaginatedList";
import LoadingSpinner from "@/components/status/LoadingSpinner";

/**
 * Build a paginated anime listing page. The four listing routes (popular,
 * top-rated, trending, upcoming) differ only by title/endpoint, so they share
 * this factory.
 */
export function createAnimeListPage({ title, endpoint, apiParams = {}, itemsPerPage = 24 }) {
  return function AnimeListPage() {
    return (
      <Suspense
        fallback={
          <div className="flex justify-center items-center min-h-[50vh]">
            <LoadingSpinner size="large" />
          </div>
        }
      >
        <AnimePaginatedList
          title={title}
          endpoint={endpoint}
          apiParams={apiParams}
          itemsPerPage={itemsPerPage}
        />
      </Suspense>
    );
  };
}
