import { createAnimeListPage } from "@/components/features/anime/createAnimeListPage";
import { pageMetadata } from "@/lib/metadata";

const text = {
  title: "Upcoming Anime",
  description: "Announced anime that have not aired yet.",
};

export const metadata = pageMetadata({ ...text, path: "/upcoming" });

export default createAnimeListPage({
  list: "upcoming",
  ...text,
  searchLabel: "Search upcoming anime",
  endpoint: "/upcoming",
  filters: ["genre", "type"],
});
