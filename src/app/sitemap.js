import { GENRES } from "@/lib/genres";
import { getHomeLists } from "@/lib/kitsu-server";
import { SITE_URL } from "@/lib/metadata";

export const revalidate = 86400;

export default async function sitemap() {
  const pages = ["", "/trending", "/popular", "/top-rated", "/upcoming", "/schedule", "/genres", "/seasons", "/find"];
  const genres = GENRES.map(({ value }) => `/genres/${value}`);
  const lists = Object.values(await getHomeLists());
  const anime = new Set(lists.flatMap((list) => list.data.map(({ id }) => `/detail/${id}`)));
  return [...pages, ...genres, ...anime].map((path) => ({ url: `${SITE_URL}${path}` }));
}
