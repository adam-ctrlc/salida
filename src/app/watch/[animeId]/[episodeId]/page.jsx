import { redirect } from "next/navigation";
import WatchView from "./WatchView";
import { getAnime, getAnimeEpisodes } from "@/lib/kitsu-server";
import { getAnimeInfo } from "@/lib/format";
import { pageMetadata } from "@/lib/metadata";

export async function generateMetadata({ params }) {
  const { animeId, episodeId } = await params;
  const anime = await getAnime(animeId);
  if (!anime) return { title: "Watch" };
  return pageMetadata({
    title: `${getAnimeInfo(anime).title} Episode ${episodeId}`,
    description: anime.attributes.synopsis,
    path: `/watch/${animeId}/${episodeId}`,
    hasOwnImage: true,
  });
}

export default async function WatchEpisodePage({ params }) {
  const { animeId, episodeId } = await params;
  const [anime, episodes] = await Promise.all([getAnime(animeId), getAnimeEpisodes(animeId)]);
  // An episode that doesn't exist leads to the first one
  if (episodes?.length && !episodes.some(({ attributes }) => String(attributes.number) === episodeId)) {
    redirect(`/watch/${animeId}/${episodes[0].attributes.number}`);
  }
  return <WatchView initialAnime={anime} initialEpisodes={episodes} />;
}
