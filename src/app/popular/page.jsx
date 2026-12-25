import { createAnimeListPage } from "@/components/features/anime/createAnimeListPage";
import { pageMetadata } from "@/lib/metadata";

const text = {
  title: "Popular Anime",
  description: "The anime that the most people have added to their lists.",
};

export const metadata = pageMetadata({ ...text, path: "/popular" });

export default createAnimeListPage({
  list: "popular",
  ...text,
  searchLabel: "Search popular anime",
  endpoint: "/popular",
});
