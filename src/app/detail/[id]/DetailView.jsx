"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import PlayCircleIcon from "@material-symbols/svg-400/rounded/play_circle.svg";
import TrailerIcon from "@material-symbols/svg-400/rounded/smart_display.svg";
import StarIcon from "@material-symbols/svg-400/rounded/star-fill.svg";
import HoverLink from "@/components/ui/HoverLink";
import ArtImage from "@/components/ui/ArtImage";
import { Button } from "@/components/ui/button";
import SectionHeading from "@/components/ui/SectionHeading";
import ErrorDisplay from "@/components/status/ErrorDisplay";
import AnimeSection from "@/components/features/anime/AnimeSection";
import MyListButton from "@/components/features/anime/MyListButton";
import NextEpisode from "@/components/features/anime/NextEpisode";
import TrailerDialog from "@/components/features/anime/TrailerDialog";
import Characters from "@/app/watch/_components/Characters";
import Franchise from "@/app/watch/_components/Franchise";
import Reviews from "@/app/watch/_components/Reviews";
import StreamingLinks from "@/app/watch/_components/StreamingLinks";
import DetailSkeleton from "./loading";
import { useAnimeExtras } from "@/hooks/useAnimeExtras";
import { useApi } from "@/hooks/useApi";
import { useProgress } from "@/hooks/useSavedItems";
import {
  getAnimeById,
  getCategories,
  getStudios,
} from "@/lib/anime-service";
import { formatDate, getAnimeInfo } from "@/lib/format";

// The server passes what it already fetched; anything missing loads here instead.
export default function DetailView({ initialAnime, initialCategories }) {
  const params = useParams();
  const router = useRouter();
  const { id } = params;

  const { data: anime, loading, error } = useApi(
    () => getAnimeById(id),
    [id],
    { enabled: !!id, preloaded: initialAnime }
  );
  const { data: categories } = useApi(() => getCategories(id), [id], {
    enabled: !!id,
    preloaded: initialCategories,
    initialData: [],
  });
  const extras = useAnimeExtras(id);
  const progress = useProgress()?.find((item) => item.anime.id === id);
  const [trailerOpen, setTrailerOpen] = useState(false);
  const { data: studios } = useApi(() => getStudios(id), [id], {
    enabled: !!id,
    initialData: [],
  });

  if (loading) return <DetailSkeleton />;

  if (error) {
    return <ErrorDisplay title="Error" message={error} retryAction={() => router.push("/")} retryText="Back Home" />;
  }

  if (!anime) return null;

  const attr = anime.attributes;
  const { title, rating, year } = getAnimeInfo(anime);
  const poster = attr.posterImage?.large || attr.posterImage?.small;
  const cover = attr.coverImage?.large || attr.coverImage?.original || poster;
  const originalTitle = attr.titles?.ja_jp || attr.titles?.en_jp;

  const details = [
    ["Original Title", originalTitle !== title && originalTitle],
    ["Status", attr.status && <span className="capitalize">{attr.status}</span>],
    ["Aired", [formatDate(attr.startDate), formatDate(attr.endDate)].filter(Boolean).join(" to ")],
    ["Episode Length", attr.episodeLength && `${attr.episodeLength} min`],
    ["Age Rating", [attr.ageRating, attr.ageRatingGuide].filter(Boolean).join(", ")],
    ["Studio", studios.map((s) => s.attributes?.name).filter(Boolean).join(", ")],
    ["Genres", categories.slice(0, 6).map((c) => c.attributes?.title).filter(Boolean).join(", ")],
    ["Popularity", attr.popularityRank && `#${attr.popularityRank}`],
    ["Rating Rank", attr.ratingRank && `#${attr.ratingRank}`],
  ].filter(([, value]) => value);

  return (
    <div className="min-h-screen px-2 pb-10 md:px-4">
      {/* Full-bleed: anchored to the page wrapper so it runs behind the header and sidebar */}
      <div className="absolute inset-x-0 top-0 h-[420px] overflow-hidden md:h-[560px]">
        <ArtImage src={cover} kind="none" seed={title} priority sizes="100vw" className="object-cover opacity-70" />
        {/* Fades the art into the page so the title stays readable */}
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent" />
      </div>

      <div className="relative grid grid-cols-[auto_minmax(0,1fr)] items-end gap-x-5 gap-y-6 pt-36 md:gap-x-10 md:pt-52">
        <div className="relative aspect-[2/3] w-28 overflow-hidden rounded-2xl bg-gray-900 sm:w-40 md:row-span-2 md:w-60">
          <ArtImage src={poster} alt={title} seed={title} priority sizes="(max-width: 768px) 160px, 240px" className="object-cover" />
        </div>

        <div className="flex flex-col gap-3 md:self-end">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm font-semibold text-gray-200">
            {rating && (
              <span className="flex items-center gap-1.5 font-bold text-white">
                <StarIcon className="size-4 text-yellow-400" />
                {rating}
              </span>
            )}
            {attr.showType && <span className="capitalize">{attr.showType}</span>}
            {year && <span>{year}</span>}
            {attr.episodeCount && (
              <span>
                {attr.episodeCount} {attr.episodeCount === 1 ? "Episode" : "Episodes"}
              </span>
            )}
            <NextEpisode nextEpisode={extras.nextEpisode} />
          </div>
          <h1 className="text-balance break-words text-2xl font-black leading-tight tracking-tight text-white sm:text-4xl md:text-5xl lg:text-6xl">
            {title}
          </h1>
        </div>

        <div className="col-span-2 flex items-center gap-3 md:flex-wrap md:col-span-1 md:col-start-2 md:self-start">
          <Button
            asChild
            className="group h-12 min-w-0 flex-1 gap-2 rounded-full bg-violet-600 px-4 text-sm font-bold text-white transition-colors hover:bg-violet-500 has-[>svg]:px-4 sm:flex-none sm:gap-2.5 sm:px-8 sm:text-base sm:has-[>svg]:px-8 md:h-14"
          >
            <HoverLink href={`/watch/${anime.id}/${progress?.episode ?? 1}`}>
              <PlayCircleIcon className="size-5" />
              {progress ? `Continue Episode ${progress.episode}` : "Watch Now"}
            </HoverLink>
          </Button>
          {/* Holds its place while the trailer is being looked up */}
          {(extras.trailerId || (extras.loading && attr.youtubeVideoId)) && (
            <Button
              disabled={!extras.trailerId}
              onClick={() => setTrailerOpen(true)}
              aria-label="Watch Trailer"
              className="size-12 cursor-pointer gap-2.5 rounded-full bg-white/10 text-base font-bold text-white backdrop-blur-xl hover:bg-white/20 sm:w-auto sm:px-7 sm:has-[>svg]:px-7 md:size-14 md:px-0 md:has-[>svg]:px-0 lg:w-auto lg:px-7 lg:has-[>svg]:px-7"
            >
              <TrailerIcon className="size-6" />
              <span className="hidden sm:inline md:hidden lg:inline">Trailer</span>
            </Button>
          )}
          <MyListButton anime={anime} />
          {trailerOpen && (
            <TrailerDialog trailerId={extras.trailerId} title={title} onClose={() => setTrailerOpen(false)} />
          )}
        </div>
      </div>

      {/* Below xl the side column stacks between the synopsis and the rest */}
      <div className="relative mt-12 grid gap-12 xl:grid-cols-[minmax(0,1fr)_288px] xl:grid-rows-[auto_1fr]">
        {attr.synopsis && (
          <section>
            <SectionHeading title="Synopsis" className="mb-4" />
            <p className="max-w-3xl whitespace-pre-line text-base leading-relaxed text-gray-300">
              {attr.synopsis}
            </p>
          </section>
        )}

        <aside className="grid content-start gap-12 md:grid-cols-2 xl:col-start-2 xl:row-span-2 xl:row-start-1 xl:grid-cols-1">
          <section>
            <SectionHeading title="Details" className="mb-4" />
            <dl className="flex flex-col gap-3 text-sm">
              {details.map(([label, value]) => (
                <div key={label} className="grid grid-cols-[7.5rem_minmax(0,1fr)] gap-3">
                  <dt className="text-gray-500">{label}</dt>
                  <dd className="font-medium text-gray-100">{value}</dd>
                </div>
              ))}
            </dl>
          </section>
          <StreamingLinks animeId={id} />
          <Franchise
            animeId={id}
            className="md:col-span-2 xl:col-span-1"
            gridClassName="sm:grid-cols-2 xl:grid-cols-1"
          />
        </aside>

        <div className="flex min-w-0 flex-col gap-12 xl:col-start-1">
          <Characters characters={extras.characters} loading={extras.loading} />
          <Reviews animeId={id} />
          {(extras.loading || extras.related.length > 0) && (
            <AnimeSection title="Related Anime" animeList={extras.related} loading={extras.loading} />
          )}
        </div>
      </div>
    </div>
  );
}
