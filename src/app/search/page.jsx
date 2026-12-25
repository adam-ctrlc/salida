import { pageMetadata } from "@/lib/metadata";
import SearchView from "./SearchView";

export const metadata = pageMetadata({
  title: "Search Anime",
  description: "Search anime by title, or browse by genre, type, year and rating.",
  path: "/search",
});

export default function SearchPage() {
  return <SearchView />;
}
