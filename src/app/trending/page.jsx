import { createAnimeListPage } from "@/components/features/anime/createAnimeListPage";

export default createAnimeListPage({
  list: "trending",
  title: "Trending Anime",
  description: "The anime getting the most attention right now.",
  searchLabel: "Search all anime",
  endpoint: "/anime/trending",
  itemsPerPage: 20,
  // Kitsu's trending list stops at 20, so searching and filtering use the full catalogue.
  filteredEndpoint: "/popular",
  filteredNote: "From all anime, most popular first.",
});
