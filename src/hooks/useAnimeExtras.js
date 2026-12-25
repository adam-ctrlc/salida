"use client";

import useSWR from "swr";
import { apiFetch } from "@/lib/api";

// Browsers keep answers for up to a day. Raise this when the answer's fields change, so
// nobody gets an old one the page can't use.
const VERSION = 2;

const EMPTY = { trailerId: null, nextEpisode: null, related: [], characters: [] };

/** Trailer, next episode, related anime and characters. */
export function useAnimeExtras(animeId) {
  const { data, isLoading } = useSWR(`/anime/${animeId}/extras?v=${VERSION}`, apiFetch, {
    revalidateOnFocus: false,
    revalidateIfStale: false,
  });
  return { ...EMPTY, ...data, loading: isLoading };
}
