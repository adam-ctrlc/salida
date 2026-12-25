import { createAnimeListPage } from "@/components/features/anime/createAnimeListPage";
import { pageMetadata } from "@/lib/metadata";

const text = {
  title: "Top Rated Anime",
  description: "The highest scoring anime, rated by the community.",
};

export const metadata = pageMetadata({ ...text, path: "/top-rated" });

export default createAnimeListPage({
  list: "topRated",
  ...text,
  searchLabel: "Search top rated anime",
  endpoint: "/top-rated",
});
