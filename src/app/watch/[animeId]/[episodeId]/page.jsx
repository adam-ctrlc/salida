import WatchView from "./WatchView";
import { getAnime, getAnimeCategories, getAnimeEpisodes } from "@/lib/kitsu-server";

export default async function WatchEpisodePage({ params }) {
  const { animeId } = await params;
  const [anime, episodes, categories] = await Promise.all([
    getAnime(animeId),
    getAnimeEpisodes(animeId),
    getAnimeCategories(animeId),
  ]);
  return (
    <WatchView initialAnime={anime} initialEpisodes={episodes} initialCategories={categories} />
  );
}
