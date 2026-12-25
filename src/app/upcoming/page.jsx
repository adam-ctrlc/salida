import { createAnimeListPage } from "@/components/features/anime/createAnimeListPage";

export default createAnimeListPage({
  list: "upcoming",
  title: "Upcoming Anime",
  description: "Announced anime that have not aired yet.",
  searchLabel: "Search upcoming anime",
  endpoint: "/upcoming",
  filters: ["genre", "type"],
});
