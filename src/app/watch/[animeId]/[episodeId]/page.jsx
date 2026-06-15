"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Zap, SkipForward, FastForward, Repeat, Lightbulb } from "lucide-react";
import EpisodePlayer from "@/app/watch/_components/EpisodePlayer";
import EpisodeInfo from "@/app/watch/_components/EpisodeInfo";
import EpisodeSelector from "@/app/watch/_components/EpisodeSelector";
import ErrorDisplay from "@/components/status/ErrorDisplay";
import RelatedAnime from "@/app/watch/_components/RelatedAnime";
import Characters from "@/app/watch/_components/Characters";
import Franchise from "@/app/watch/_components/Franchise";
import Switch from "@/components/ui/Switch";
import { useApi } from "@/hooks/useApi";
import {
  getAnimeById,
  getEpisodes,
  getCategories,
  getAnimeCharacters,
} from "@/lib/anime-service";

export default function WatchEpisodePage() {
  const params = useParams();
  const router = useRouter();
  const { animeId, episodeId: initialEpisodeId } = params;

  const { data: anime, loading: animeLoading, error: animeError } = useApi(
    () => getAnimeById(animeId, { include: "categories" }),
    [animeId],
    { enabled: !!animeId }
  );
  const { data: episodes, loading: episodesLoading, error: episodesError } = useApi(
    () => getEpisodes(animeId),
    [animeId],
    { enabled: !!animeId, initialData: [] }
  );
  const { data: categories } = useApi(() => getCategories(animeId), [animeId], {
    enabled: !!animeId,
    initialData: [],
  });
  const { data: characters } = useApi(() => getAnimeCharacters(animeId), [animeId], {
    enabled: !!animeId,
    initialData: [],
  });

  const loading = animeLoading || episodesLoading;
  const error = animeError || episodesError;

  const [currentEpisode, setCurrentEpisode] = useState(null);
  const [episodeLoading, setEpisodeLoading] = useState(false);
  const [autoPlay, setAutoPlay] = useState(false);
  const [autoNext, setAutoNext] = useState(true);
  const [skipIntro, setSkipIntro] = useState(false);
  const [loop, setLoop] = useState(false);
  const [lightsOff, setLightsOff] = useState(false);

  // Pick the current episode from the URL once episodes load, redirecting to the
  // first episode when the requested one doesn't exist.
  useEffect(() => {
    if (!episodes.length) {
      setCurrentEpisode(null);
      return;
    }

    const initialEpisode = episodes.find(
      (ep) => ep.attributes.number === parseInt(initialEpisodeId)
    );

    if (initialEpisode) {
      setCurrentEpisode(initialEpisode);
    } else {
      setCurrentEpisode(episodes[0]);
      router.replace(`/watch/${animeId}/${episodes[0].attributes.number}`, undefined, {
        shallow: true,
      });
    }
  }, [episodes, initialEpisodeId, animeId, router]);

  useEffect(() => {
    const handlePopState = () => {
      const urlParts = window.location.pathname.split("/");
      const currentEpisodeId = urlParts[urlParts.length - 1];

      if (episodes.length > 0 && currentEpisodeId) {
        const newEpisode = episodes.find(
          (ep) => ep.attributes.number === parseInt(currentEpisodeId)
        );

        if (newEpisode && newEpisode.id !== currentEpisode?.id) {
          setEpisodeLoading(true);

          setCurrentEpisode(newEpisode);

          setTimeout(() => {
            setEpisodeLoading(false);
          }, 300);
        }
      }
    };

    window.addEventListener("popstate", handlePopState);

    return () => {
      window.removeEventListener("popstate", handlePopState);
    };
  }, [episodes, currentEpisode]);

  const handleSelectEpisode = (selectedEpisodeNumber) => {
    const newEpisode = episodes.find(
      (ep) => ep.attributes.number === selectedEpisodeNumber
    );

    if (newEpisode && newEpisode.id !== currentEpisode?.id) {
      setEpisodeLoading(true);

      setCurrentEpisode(newEpisode);

      const newUrl = `/watch/${animeId}/${selectedEpisodeNumber}`;
      window.history.pushState({}, "", newUrl);

      setTimeout(() => {
        setEpisodeLoading(false);
      }, 300);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-transparent pt-24 pb-12">
        <div className="container mx-auto px-4">
          <div className="h-10 bg-gray-800/50 rounded-xl animate-pulse mb-8 w-1/3"></div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 flex flex-col gap-6">
              <div className="bg-gray-800/50 backdrop-blur-sm rounded-2xl aspect-video animate-pulse border border-white/5"></div>
              <div className="bg-gray-800/50 backdrop-blur-sm rounded-2xl p-6 border border-white/5">
                <div className="h-6 bg-gray-700/50 rounded animate-pulse mb-4 w-1/2"></div>
                <div className="flex flex-col gap-2">
                  <div className="h-4 bg-gray-700/50 rounded animate-pulse"></div>
                  <div className="h-4 bg-gray-700/50 rounded animate-pulse w-3/4"></div>
                </div>
              </div>
            </div>
            <div className="lg:col-span-1">
              <div className="bg-gray-800/50 backdrop-blur-sm rounded-2xl p-6 border border-white/5">
                <div className="h-6 bg-gray-700/50 rounded animate-pulse mb-6 w-1/3"></div>
                <div className="flex flex-col gap-3">
                  {[...Array(6)].map((_, i) => (
                    <div
                      key={i}
                      className="h-14 bg-gray-700/50 rounded-xl animate-pulse"
                    ></div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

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

  if (!anime || !currentEpisode) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center text-white/70 font-medium text-lg">
        Data missing, but not in loading or error state.
      </div>
    );
  }

  const title =
    anime.attributes.titles?.en ||
    anime.attributes.titles?.en_jp ||
    anime.attributes.canonicalTitle;

  const currentIndex = episodes.findIndex((ep) => ep.id === currentEpisode?.id);
  const hasPrev = currentIndex > 0;
  const hasNext = currentIndex > -1 && currentIndex < episodes.length - 1;
  const goPrev = () =>
    hasPrev && handleSelectEpisode(episodes[currentIndex - 1].attributes.number);
  const goNext = () =>
    hasNext && handleSelectEpisode(episodes[currentIndex + 1].attributes.number);

  const playbackOptions = [
    { key: "autoplay", label: "Autoplay", icon: Zap, checked: autoPlay, onChange: setAutoPlay },
    { key: "autonext", label: "Auto-play next", icon: SkipForward, checked: autoNext, onChange: setAutoNext },
    { key: "skipintro", label: "Skip intro", icon: FastForward, checked: skipIntro, onChange: setSkipIntro },
    { key: "loop", label: "Loop episode", icon: Repeat, checked: loop, onChange: setLoop },
    { key: "lightsoff", label: "Lights off", icon: Lightbulb, checked: lightsOff, onChange: setLightsOff },
  ];

  return (
    <div className="min-h-screen bg-transparent pt-12 md:pt-24 pb-12">
      {/* Lights-off (theater) dim overlay — click to restore */}
      {lightsOff && (
        <div
          className="fixed inset-0 z-40 bg-black/85 transition-opacity"
          onClick={() => setLightsOff(false)}
        />
      )}

      <div className="container mx-auto px-4">
        {/* Title Section */}
        <h1 className="text-2xl md:text-4xl font-black text-white mb-6 md:mb-8 tracking-tight drop-shadow-lg line-clamp-1 md:line-clamp-none">
          {title}
        </h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 md:gap-8 mb-12">
          {/* Main Content: Player & Info */}
          <div className="lg:col-span-2 flex flex-col gap-6 md:gap-8">
            <div className={`rounded-2xl overflow-hidden shadow-2xl shadow-purple-900/20 ring-1 ring-white/10 bg-black/40 backdrop-blur-sm ${lightsOff ? "relative z-50" : ""}`}>
              {episodeLoading ? (
                <div className="bg-gray-800/50 aspect-video animate-pulse flex items-center justify-center">
                  <div className="w-10 md:w-12 h-10 md:h-12 border-4 border-purple-500 border-t-transparent rounded-full animate-spin"></div>
                </div>
              ) : (
                <EpisodePlayer
                  episode={currentEpisode}
                  anime={anime}
                  onPrev={goPrev}
                  onNext={goNext}
                  hasPrev={hasPrev}
                  hasNext={hasNext}
                  autoPlay={autoPlay}
                  autoNext={autoNext}
                  skipIntro={skipIntro}
                  loop={loop}
                />
              )}
            </div>

            {/* Playback options */}
            <div className="flex flex-wrap items-center gap-x-6 gap-y-3 rounded-2xl border border-white/5 bg-[#121212]/60 px-5 py-3 backdrop-blur-xl">
              <span className="text-xs font-bold uppercase tracking-widest text-gray-500">
                Playback
              </span>
              {playbackOptions.map(({ key, label, icon: Icon, checked, onChange }) => (
                <label key={key} className="flex cursor-pointer items-center gap-2.5">
                  <Switch checked={checked} onCheckedChange={onChange} />
                  <span className="flex items-center gap-1.5 text-sm font-medium text-gray-300">
                    <Icon className="h-4 w-4 text-purple-400" />
                    {label}
                  </span>
                </label>
              ))}
            </div>

            <div className="bg-[#121212]/60 backdrop-blur-xl rounded-2xl border border-white/5 p-0.5 md:p-1 shadow-xl">
              <EpisodeInfo episode={currentEpisode} anime={anime} />
            </div>
          </div>

          {/* Sidebar: Episode Selector */}
          <div className="lg:col-span-1">
            <div className="bg-[#121212]/60 backdrop-blur-xl rounded-2xl border border-white/5 overflow-hidden shadow-xl h-full max-h-[800px] sticky top-24">
              <EpisodeSelector
                episodes={episodes}
                currentEpisodeId={currentEpisode.id}
                onSelectEpisode={handleSelectEpisode}
                anime={anime}
              />
            </div>
          </div>
        </div>

        {/* Franchise Section */}
        <div className="mb-8 md:mb-12">
          <Franchise animeId={animeId} />
        </div>

        {/* Characters Section */}
        <div className="mb-8 md:mb-12">
          <Characters characters={characters} />
        </div>

        {/* Related Anime Section */}
        {categories.length > 0 && (
          <div className="mt-8 md:mt-12">
            <RelatedAnime animeId={animeId} categories={categories} />
          </div>
        )}
      </div>
    </div>
  );
}
