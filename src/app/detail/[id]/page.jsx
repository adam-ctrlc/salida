import DetailView from "./DetailView";
import { getAnime, getAnimeCategories } from "@/lib/kitsu-server";
import { getAnimeInfo } from "@/lib/format";
import { pageMetadata } from "@/lib/metadata";

// Built on the first visit, then served ready-made and refreshed every hour.
export const revalidate = 3600;
export const generateStaticParams = () => [];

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
  // An error keeps the last good copy of the page; a half-empty one would be saved instead
  if (!anime) throw new Error("Kitsu is not answering");
  return <DetailView initialAnime={anime} initialCategories={categories} />;
}
