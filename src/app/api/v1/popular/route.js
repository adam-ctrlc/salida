import { createKitsuRoute, withPagination } from "../config";
import { ANIME_LISTS, slimList } from "@/lib/anime-lists";

export const GET = createKitsuRoute({
  transform: slimList,
  endpoint: "/anime",
  buildParams: (searchParams) => withPagination(searchParams, ANIME_LISTS.popular.params),
  errorMessage: "Failed to fetch popular anime",
});
