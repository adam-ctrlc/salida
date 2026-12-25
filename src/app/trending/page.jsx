import { createAnimeListPage } from "@/components/features/anime/createAnimeListPage";
import { pageMetadata } from "@/lib/metadata";

const text = {
  title: "Trending Anime",
  description: "The anime getting the most attention right now.",
};

export const metadata = pageMetadata({ ...text, path: "/trending" });

export default createAnimeListPage({
  list: "trending",
  ...text,
  searchLabel: "Search all anime",
  endpoint: "/anime/trending",
  itemsPerPage: 20,
  // Kitsu's trending list stops at 20, so searching and filtering use the full catalogue.
  filteredEndpoint: "/popular",
  filteredNote: "From all anime, most popular first.",
});
