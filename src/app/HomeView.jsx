"use client";

import Hero from "@/components/layout/Hero";
import AnimeSection from "@/components/features/anime/AnimeSection";
import ContinueWatching from "@/components/features/anime/ContinueWatching";
import RankingList from "@/components/features/anime/RankingList";
import { SWRConfig } from "swr";
import { useAnimeLists } from "@/hooks/useAnimeLists";
import ErrorDisplay from "@/components/status/ErrorDisplay";

function HomeContent() {
  const {
    trendingAnime,
    popularAnime,
    topRatedAnime,
    upcomingAnime,
    loading,
    error,
    refetch,
  } = useAnimeLists(["trending", "popular", "topRated", "upcoming"]);

  if (error) {
    return <ErrorDisplay title="Could Not Load Anime" message={error} retryAction={refetch} />;
  }

  return (
    <div className="min-h-screen bg-transparent text-gray-100">
      {/* Full-bleed: anchored to the page wrapper so it runs behind the header and sidebar */}
      <div id="hero" className="absolute inset-x-0 top-0">
        <Hero featuredAnime={trendingAnime?.slice(0, 5) || []} />
      </div>
      {/* Reserves the hero's height, minus the header and its margins (6rem) */}
      <div
        aria-hidden="true"
        className="h-[calc(75vh-6rem)] min-h-[calc(560px-6rem)] md:h-[calc(90vh-6rem)]"
      />

      <div className="grid gap-12 px-2 py-10 md:px-4 xl:grid-cols-[minmax(0,1fr)_288px] xl:gap-12">
        <div className="flex min-w-0 flex-col gap-12">
          <ContinueWatching />
          <AnimeSection
            title="Trending Now"
            animeList={trendingAnime}
            viewMoreLink="/trending"
            loading={loading}
          />
          <AnimeSection
            title="Most Popular"
            animeList={popularAnime}
            viewMoreLink="/popular"
            loading={loading}
          />
          <AnimeSection
            title="Upcoming Releases"
            animeList={upcomingAnime}
            viewMoreLink="/upcoming"
            loading={loading}
          />
        </div>

        <div className="grid min-w-0 content-start gap-12 md:grid-cols-2 xl:grid-cols-1">
          <RankingList title="Top Anime" href="/top-rated" items={topRatedAnime} loading={loading} />
          <RankingList
            title="Trending"
            href="/trending"
            items={trendingAnime}
            count={5}
            // Phones already show Trending Now further up.
            className="max-md:hidden"
            loading={loading}
          />
        </div>
      </div>
    </div>
  );
}

/** @param {Object} props.lists  Lists the server already fetched, keyed by API path. */
export default function HomeView({ lists }) {
  return (
    <SWRConfig value={{ fallback: lists }}>
      <HomeContent />
    </SWRConfig>
  );
}
