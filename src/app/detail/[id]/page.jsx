import DetailView from "./DetailView";
import { getAnime, getAnimeCategories } from "@/lib/kitsu-server";
import { getAnimeInfo } from "@/lib/format";
import { pageMetadata } from "@/lib/metadata";

export async function generateMetadata({ params }) {
  const { id } = await params;
  const anime = await getAnime(id);
  if (!anime) return { title: "Anime" };
  return pageMetadata({
    title: getAnimeInfo(anime).title,
    description: anime.attributes.synopsis,
    path: `/detail/${id}`,
    hasOwnImage: true,
  });
}

export default async function AnimeDetailPage({ params }) {
  const { id } = await params;
  const [anime, categories] = await Promise.all([getAnime(id), getAnimeCategories(id)]);
  return <DetailView initialAnime={anime} initialCategories={categories} />;
}
