"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Autoplay from "@material-symbols/svg-400/rounded/autoplay.svg";
import PlayNext from "@material-symbols/svg-400/rounded/queue_play_next.svg";
import FastForward from "@material-symbols/svg-400/rounded/fast_forward.svg";
import Repeat from "@material-symbols/svg-400/rounded/repeat.svg";
import LightOff from "@material-symbols/svg-400/rounded/light_off.svg";
import EpisodePlayer from "@/app/watch/_components/EpisodePlayer";
import EpisodeInfo from "@/app/watch/_components/EpisodeInfo";
import EpisodeSelector from "@/app/watch/_components/EpisodeSelector";
import ErrorDisplay from "@/components/status/ErrorDisplay";
import RelatedAnime from "@/app/watch/_components/RelatedAnime";
import Reviews from "@/app/watch/_components/Reviews";
import StreamingLinks from "@/app/watch/_components/StreamingLinks";
import { useAnimeLists } from "@/hooks/useAnimeLists";
import AnimeSection from "@/components/features/anime/AnimeSection";
import Characters from "@/app/watch/_components/Characters";
import Franchise from "@/app/watch/_components/Franchise";
import { Skeleton } from "@/components/ui/skeleton";
import Switch from "@/components/ui/Switch";
import { PLAYER_HEIGHT, PLAYER_SKELETON_FADE, PLAYER_SPACER } from "@/app/watch/_components/player-size";
import WatchSkeleton from "./loading";
import { useApi } from "@/hooks/useApi";
import { useCurrentEpisode } from "@/hooks/useCurrentEpisode";
import { cn } from "@/lib/utils";
import {
  getAnimeById,
  getEpisodes,
  getCategories,
  getAnimeCharacters,
} from "@/lib/anime-service";

// The server passes what it already fetched; anything missing loads here instead.
export default function WatchView({ initialAnime, initialEpisodes, initialCategories }) {
  const { animeId } = useParams();
  const router = useRouter();
  const {
    trendingAnime,
    topRatedAnime,
    upcomingAnime,
    loading: listsLoading,
  } = useAnimeLists(["trending", "topRated", "upcoming"]);

  const { data: anime, loading: animeLoading, error: animeError } = useApi(
    () => getAnimeById(animeId),
    [animeId],
    { enabled: !!animeId, preloaded: initialAnime }
  );
  const { data: episodes, loading: episodesLoading, error: episodesError } = useApi(
    () => getEpisodes(animeId),
    [animeId],
    { enabled: !!animeId, initialData: [], preloaded: initialEpisodes }
  );
  const { data: categories } = useApi(() => getCategories(animeId), [animeId], {
    enabled: !!animeId,
    preloaded: initialCategories,
    initialData: [],
  });
  const { data: characters } = useApi(() => getAnimeCharacters(animeId), [animeId], {
    enabled: !!animeId,
    initialData: [],
  });

  const loading = animeLoading || episodesLoading;
  const error = animeError || episodesError;

  const {
    current: currentEpisode,
    previous,
    next,
    isSwitching,
    selectEpisode,
  } = useCurrentEpisode(animeId, episodes);
  const [autoPlay, setAutoPlay] = useState(false);
  const [autoNext, setAutoNext] = useState(true);
  const [skipIntro, setSkipIntro] = useState(false);
  const [loop, setLoop] = useState(false);
  const [lightsOff, setLightsOff] = useState(false);
  const [controlsVisible, setControlsVisible] = useState(true);

  if (loading) return <WatchSkeleton />;

  if (error) {
    return (
      <ErrorDisplay
        title="Error Loading Episode"
        message={error}
        retryAction={() => router.push("/")}
        retryText="Back to Home"
      />
    );
  }

  if (!anime || episodes.length === 0) {
    return (
      <ErrorDisplay
        title="No Episodes Yet"
        message="There are no episodes to watch for this anime yet."
        retryAction={() => router.push(`/detail/${animeId}`)}
        retryText="View Details"
      />
    );
  }

  // The episode is picked right after the list arrives.
  if (!currentEpisode) return <WatchSkeleton />;

  const playbackOptions = [
    { key: "autoplay", label: "Autoplay", icon: Autoplay, checked: autoPlay, onChange: setAutoPlay },
    { key: "autonext", label: "Auto-Play Next", icon: PlayNext, checked: autoNext, onChange: setAutoNext },
    { key: "skipintro", label: "Skip Intro", icon: FastForward, checked: skipIntro, onChange: setSkipIntro },
    { key: "loop", label: "Loop Episode", icon: Repeat, checked: loop, onChange: setLoop },
    { key: "lightsoff", label: "Lights Off", icon: LightOff, checked: lightsOff, onChange: setLightsOff },
  ];

  return (
    <div className="min-h-screen px-2 pb-10 md:px-4">
      {/* Lights-off (theater) dim overlay — click to restore */}
      {lightsOff && (
        <div
          className="fixed inset-0 z-40 bg-black/85 transition-opacity"
          onClick={() => setLightsOff(false)}
        />
      )}

      {/* Full-bleed: anchored to the page wrapper so it runs behind the header and sidebar */}
      <div className={cn("absolute inset-x-0 top-0", PLAYER_HEIGHT, lightsOff && "z-[45]")}>
        {isSwitching ? (
          <Skeleton className={cn("h-full w-full rounded-none border-0", PLAYER_SKELETON_FADE)} />
        ) : (
          <EpisodePlayer
            episode={currentEpisode}
            anime={anime}
            onPrev={previous && (() => selectEpisode(previous.attributes.number))}
            onNext={next && (() => selectEpisode(next.attributes.number))}
            autoPlay={autoPlay}
            autoNext={autoNext}
            skipIntro={skipIntro}
            loop={loop}
            playbackOptions={playbackOptions}
            onControlsVisibleChange={setControlsVisible}
          />
        )}
      </div>
      <div aria-hidden="true" className={PLAYER_SPACER} />

      {/* Sits on the faded lower part of the video and fades with its controls */}
      <div
        className={cn(
          "relative transition-opacity duration-500 focus-within:opacity-100 hover:opacity-100 has-[dialog[open]]:opacity-100",
          lightsOff ? "z-[46]" : "z-10",
          controlsVisible ? "opacity-100" : "opacity-0"
        )}
      >
        <EpisodeSelector
          episodes={episodes}
          currentEpisodeId={currentEpisode.id}
          onSelectEpisode={selectEpisode}
          anime={anime}
        />
      </div>

      {/* On larger screens these live in the player bar */}
      <div
        className={cn(
          "relative mt-4 flex flex-wrap items-center gap-x-6 gap-y-3 lg:hidden",
          lightsOff ? "z-[46]" : "z-10"
        )}
      >
        {playbackOptions.map(({ key, label, checked, onChange }) => (
          <label key={key} className="flex cursor-pointer items-center gap-2 text-sm font-medium text-gray-300">
            <Switch checked={checked} onCheckedChange={onChange} />
            {label}
          </label>
        ))}
      </div>

      {/* Below lg the side column stacks between the player and the rest */}
      <div className="mt-8 grid gap-x-8 gap-y-12 lg:grid-cols-[minmax(0,1fr)_320px] lg:grid-rows-[auto_1fr]">
        <div className="min-w-0">
          <EpisodeInfo episode={currentEpisode} anime={anime} />
        </div>

        <aside className="flex min-w-0 flex-col gap-12 lg:col-start-2 lg:row-span-2 lg:row-start-1">
          <Franchise animeId={animeId} gridClassName="sm:grid-cols-2 lg:grid-cols-1" />
          <StreamingLinks animeId={animeId} />
        </aside>

        <div className="flex min-w-0 flex-col gap-12 lg:col-start-1">
          <Characters characters={characters} />
          {categories.length > 0 && <RelatedAnime animeId={animeId} categories={categories} />}
        </div>
      </div>

      <div className="mt-12 flex flex-col gap-12">
        <Reviews animeId={animeId} hideWhenEmpty />
        <AnimeSection
          title="Trending Now"
          animeList={trendingAnime}
          viewMoreLink="/trending"
          loading={listsLoading}
          singleRow
        />
        <AnimeSection
          title="Top Rated"
          animeList={topRatedAnime}
          viewMoreLink="/top-rated"
          loading={listsLoading}
          singleRow
        />
        <AnimeSection
          title="Upcoming Releases"
          animeList={upcomingAnime}
          viewMoreLink="/upcoming"
          loading={listsLoading}
          singleRow
        />
      </div>
    </div>
  );
}
