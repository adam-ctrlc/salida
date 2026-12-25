"use client";

import useSWR from "swr";
import { apiFetch } from "@/lib/api";
import { ANIME_LISTS } from "@/lib/anime-lists";

const SWR_OPTIONS = { revalidateOnFocus: false, revalidateIfStale: false };

/**
 * The site's main anime lists. Only the lists named are fetched, and every component
 * asking for the same one shares a single request.
 * @param {string[]} names  Any of "trending", "popular", "topRated", "upcoming".
 */
export function useAnimeLists(names) {
  const key = (name) => (names.includes(name) ? ANIME_LISTS[name].apiPath : null);
  const lists = {
    trending: useSWR(key("trending"), apiFetch, SWR_OPTIONS),
    popular: useSWR(key("popular"), apiFetch, SWR_OPTIONS),
    topRated: useSWR(key("topRated"), apiFetch, SWR_OPTIONS),
    upcoming: useSWR(key("upcoming"), apiFetch, SWR_OPTIONS),
  };
  const used = names.map((name) => lists[name]);
  const error = used.find((list) => list.error)?.error;

  return {
    trendingAnime: lists.trending.data?.data || [],
    popularAnime: lists.popular.data?.data || [],
    topRatedAnime: lists.topRated.data?.data || [],
    upcomingAnime: lists.upcoming.data?.data || [],
    loading: used.some((list) => !list.data && !list.error),
    error: error ? error.message || "An unknown error occurred while fetching data." : null,
    refetch: () => used.forEach((list) => list.mutate()),
  };
}
