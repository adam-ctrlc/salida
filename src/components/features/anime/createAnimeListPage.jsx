import { Suspense } from "react";
import AnimeListSkeleton from "@/components/features/anime/AnimeListSkeleton";
import AnimePaginatedList from "@/components/features/anime/AnimePaginatedList";
import { getListFirstPage } from "@/lib/kitsu-server";

/**
 * Build a searchable, paginated anime listing page. The four listing routes
 * (popular, top-rated, trending, upcoming) share this factory and differ only
 * by the AnimePaginatedList props they pass.
 * @param {string} list  Name in ANIME_LISTS; its first page is fetched on the server.
 */
export function createAnimeListPage({ list, ...props }) {
  return async function AnimeListPage() {
    const firstPage = await getListFirstPage(list, props.itemsPerPage ?? 24);
    return (
      <Suspense fallback={<AnimeListSkeleton title={props.title} description={props.description} />}>
        <AnimePaginatedList {...props} firstPage={firstPage} />
      </Suspense>
    );
  };
}
