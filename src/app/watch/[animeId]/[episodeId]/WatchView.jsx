"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Autoplay from "@material-symbols/svg-400/rounded/autoplay.svg";
import PlayNext from "@material-symbols/svg-400/rounded/queue_play_next.svg";
import FastForward from "@material-symbols/svg-400/rounded/fast_forward.svg";
import Repeat from "@material-symbols/svg-400/rounded/repeat.svg";
import TrailerIcon from "@material-symbols/svg-400/rounded/smart_display.svg";
import LightOff from "@material-symbols/svg-400/rounded/light_off.svg";
import EpisodePlayer from "@/app/watch/_components/EpisodePlayer";
import EpisodeInfo from "@/app/watch/_components/EpisodeInfo";
import EpisodeSelector from "@/app/watch/_components/EpisodeSelector";
import ErrorDisplay from "@/components/status/ErrorDisplay";
import NextEpisode from "@/components/features/anime/NextEpisode";
import TrailerDialog from "@/components/features/anime/TrailerDialog";
import Reviews from "@/app/watch/_components/Reviews";
import StreamingLinks from "@/app/watch/_components/StreamingLinks";
import { useAnimeLists } from "@/hooks/useAnimeLists";
import AnimeSection from "@/components/features/anime/AnimeSection";
import Characters from "@/app/watch/_components/Characters";
import Franchise from "@/app/watch/_components/Franchise";
import { Skeleton } from "@/components/ui/skeleton";
import { PLAYER_HEIGHT, PLAYER_SKELETON_FADE, PLAYER_SPACER } from "@/app/watch/_components/player-size";
import WatchSkeleton from "./loading";
import { useAnimeExtras } from "@/hooks/useAnimeExtras";
import { useApi } from "@/hooks/useApi";
import { findProgress, removeProgress, saveProgress, setWatched, useWatched } from "@/hooks/useSavedItems";
import { useCurrentEpisode } from "@/hooks/useCurrentEpisode";
import { cn } from "@/lib/utils";
import { getAnimeById, getEpisodes } from "@/lib/anime-service";
import { getAnimeInfo } from "@/lib/format";

// Touch screens have no tooltips, so each button carries a short label.
function PlaybackOption({ icon: Icon, label, text, ...props }) {
  return (
    <button
      type="button"
      aria-label={label}
      className="group flex min-w-0 flex-1 cursor-pointer flex-col items-center gap-1.5 text-[10px] font-medium min-[380px]:text-[11px] text-gray-300 outline-none md:flex-none md:text-xs"
      {...props}
    >
      <span className="flex size-11 items-center justify-center rounded-full bg-white/10 text-white transition-colors group-hover:bg-white/20 group-focus-visible:ring-2 group-focus-visible:ring-violet-300 group-aria-pressed:bg-violet-600">
        <Icon className="size-6" />
      </span>
      <span className="whitespace-nowrap">{text}</span>
    </button>
  );
}

// The server passes what it already fetched; anything missing loads here instead.
export default function WatchView({ initialAnime, initialEpisodes }) {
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
  const extras = useAnimeExtras(animeId);
  const watched = useWatched(animeId);
  const [trailerOpen, setTrailerOpen] = useState(false);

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

  const getStartTime = () => {
    const saved = findProgress(animeId);
    return saved?.episode === currentEpisode.attributes.number ? saved.time : 0;
  };

  // A finished episode hands over to the next one, so Continue Watching offers that.
  const handleProgress = (time, duration) => {
    if (time >= duration) setWatched(animeId, currentEpisode.attributes.number, true);
    if (time < duration) saveProgress(anime, currentEpisode, time, duration);
    else if (next) saveProgress(anime, next, 0, duration);
    else removeProgress(animeId);
  };

  const openTrailer = extras.trailerId ? () => setTrailerOpen(true) : undefined;

  const playbackOptions = [
    { key: "autoplay", label: "Autoplay", shortLabel: "Autoplay", icon: Autoplay, checked: autoPlay, onChange: setAutoPlay },
    { key: "autonext", label: "Auto-Play Next", shortLabel: "Auto Next", icon: PlayNext, checked: autoNext, onChange: setAutoNext },
    { key: "skipintro", label: "Skip Intro", shortLabel: "Skip Intro", icon: FastForward, checked: skipIntro, onChange: setSkipIntro },
    { key: "loop", label: "Loop Episode", shortLabel: "Loop", icon: Repeat, checked: loop, onChange: setLoop },
    { key: "lightsoff", label: "Lights Off", shortLabel: "Lights Off", icon: LightOff, checked: lightsOff, onChange: setLightsOff },
  ];

  return (
    <div className="min-h-screen px-2 pb-10 md:px-4">
      {trailerOpen && (
        <TrailerDialog
          trailerId={extras.trailerId}
          title={getAnimeInfo(anime).title}
          onClose={() => setTrailerOpen(false)}
        />
      )}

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
            getStartTime={getStartTime}
            onProgress={handleProgress}
            onPlayTrailer={openTrailer}
          />
        )}
      </div>
      <div aria-hidden="true" className={PLAYER_SPACER} />

      {/* From md up it sits on the faded lower part of the video and fades with its controls */}
      <div
        className={cn(
          "relative transition-opacity duration-500 focus-within:opacity-100 hover:opacity-100 has-[dialog[open]]:opacity-100",
          lightsOff ? "z-[46]" : "z-10",
          controlsVisible ? "opacity-100" : "md:opacity-0"
        )}
      >
        <EpisodeSelector
          episodes={episodes}
          currentEpisodeId={currentEpisode.id}
          onSelectEpisode={selectEpisode}
          watched={watched}
          anime={anime}
        />
      </div>

      {/* On larger screens these live in the player bar */}
      <div className={cn("relative mt-6 flex md:gap-4 lg:hidden", lightsOff ? "z-[46]" : "z-10")}>
        {playbackOptions.map(({ key, label, shortLabel, icon, checked, onChange }) => (
          <PlaybackOption
            key={key}
            icon={icon}
            label={label}
            text={shortLabel}
            aria-pressed={checked}
            onClick={() => onChange(!checked)}
          />
        ))}
        {openTrailer && (
          <PlaybackOption icon={TrailerIcon} label="Watch Trailer" text="Trailer" onClick={openTrailer} />
        )}
      </div>

      {/* Below lg the side column stacks between the player and the rest */}
      <div className="mt-8 grid gap-x-8 gap-y-12 lg:grid-cols-[minmax(0,1fr)_320px] lg:grid-rows-[auto_1fr]">
        <div className="min-w-0">
          <EpisodeInfo
            episode={currentEpisode}
            anime={anime}
            nextEpisode={<NextEpisode nextEpisode={extras.nextEpisode} />}
            isWatched={watched.has(currentEpisode.attributes.number)}
            onWatchedChange={(value) => setWatched(animeId, currentEpisode.attributes.number, value)}
          />
        </div>

        <aside className="flex min-w-0 flex-col gap-12 lg:col-start-2 lg:row-span-2 lg:row-start-1">
          <Franchise animeId={animeId} gridClassName="sm:grid-cols-2 lg:grid-cols-1" />
          <StreamingLinks animeId={animeId} />
        </aside>

        <div className="flex min-w-0 flex-col gap-12 lg:col-start-1">
          <Characters characters={extras.characters} loading={extras.loading} />
          {(extras.loading || extras.related.length > 0) && (
            <AnimeSection title="Related Anime" animeList={extras.related} loading={extras.loading} />
          )}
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
