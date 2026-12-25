import { createKitsuRoute, withPagination } from "../config";
import { ANIME_LISTS } from "@/lib/anime-lists";

export const GET = createKitsuRoute({
  endpoint: "/anime",
  buildParams: (searchParams) =>
    withPagination(searchParams, ANIME_LISTS.upcoming.params),
  errorMessage: "Failed to fetch upcoming anime",
});
