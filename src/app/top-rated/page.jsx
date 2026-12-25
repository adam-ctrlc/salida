import { createAnimeListPage } from "@/components/features/anime/createAnimeListPage";

export default createAnimeListPage({
  list: "topRated",
  title: "Top Rated Anime",
  description: "The highest scoring anime, rated by the community.",
  searchLabel: "Search top rated anime",
  endpoint: "/top-rated",
});
