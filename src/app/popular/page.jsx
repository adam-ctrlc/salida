import { createAnimeListPage } from "@/components/features/anime/createAnimeListPage";

export default createAnimeListPage({
  list: "popular",
  title: "Popular Anime",
  description: "The anime that the most people have added to their lists.",
  searchLabel: "Search popular anime",
  endpoint: "/popular",
});
