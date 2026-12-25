import DetailView from "./DetailView";
import { getAnime, getAnimeCategories } from "@/lib/kitsu-server";

export default async function AnimeDetailPage({ params }) {
  const { id } = await params;
  const [anime, categories] = await Promise.all([getAnime(id), getAnimeCategories(id)]);
  return <DetailView initialAnime={anime} initialCategories={categories} />;
}
