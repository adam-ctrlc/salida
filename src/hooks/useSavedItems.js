"use client";

import { useMemo, useSyncExternalStore } from "react";
import { toCardAnime } from "@/lib/format";

// My List, Continue Watching and watched episodes live in this browser only, newest first. Each entry keeps
// what its card shows, so the pages need no requests.
const EMPTY = [];
const listeners = new Set();

function createStore(key, maxItems) {
  let raw = null;
  let items = EMPTY;

  const read = () => {
    let stored = null;
    try {
      stored = localStorage.getItem(key);
    } catch {
      // Storage is blocked, as in some private windows: act as if nothing is saved.
    }
    if (stored !== raw) {
      raw = stored;
      try {
        const parsed = JSON.parse(stored);
        items = Array.isArray(parsed) ? parsed : EMPTY;
      } catch {
        items = EMPTY;
      }
    }
    return items;
  };

  const write = (next) => {
    try {
      localStorage.setItem(key, JSON.stringify(next.slice(0, maxItems)));
    } catch {
      return;
    }
    listeners.forEach((listener) => listener());
  };

  return {
    read,
    find: (animeId) => read().find((item) => item.anime.id === animeId),
    /** Change an item where it stands, without moving it to the front. */
    update: (animeId, changes) =>
      write(read().map((item) => (item.anime.id === animeId ? { ...item, ...changes } : item))),
    put: (item) => write([item, ...read().filter(({ anime }) => anime.id !== item.anime.id)]),
    remove: (animeId) => write(read().filter(({ anime }) => anime.id !== animeId)),
  };
}

export const LIST_STATUSES = [
  { value: "watching", label: "Watching" },
  { value: "planned", label: "Plan to Watch" },
  { value: "completed", label: "Completed" },
];

const myList = createStore("salida:my-list", 500);
const watched = createStore("salida:watched", 500);
const progress = createStore("salida:progress", 20);

function subscribe(listener) {
  listeners.add(listener);
  // Fires when another tab changes something.
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

/** Saved items, or null while the page is still loading and they aren't known yet. */
const useStore = (store) => useSyncExternalStore(subscribe, store.read, () => null);

export function useMyList() {
  const stored = useStore(myList);
  return useMemo(() => {
    // Anime saved before statuses existed count as planned.
    const items = stored && stored.map((item) => ({ ...item, status: item.status ?? "planned" }));
    return {
      items,
      get: (animeId) => items?.find(({ anime }) => anime.id === animeId),
      add: (anime) => myList.put({ anime: toCardAnime(anime), status: "planned" }),
      update: myList.update,
      remove: myList.remove,
    };
  }, [stored]);
}

/** The numbers of an anime's watched episodes, as a Set. */
export function useWatched(animeId) {
  const items = useStore(watched);
  return useMemo(
    () => new Set(items?.find(({ anime }) => anime.id === animeId)?.episodes),
    [items, animeId]
  );
}

export function setWatched(animeId, episode, isWatched) {
  const others = (watched.find(animeId)?.episodes ?? []).filter((number) => number !== episode);
  const episodes = isWatched ? [...others, episode] : others;
  if (episodes.length) watched.put({ anime: { id: animeId }, episodes });
  else watched.remove(animeId);
}

export const useProgress = () => useStore(progress);
export const findProgress = progress.find;
export const removeProgress = progress.remove;

/** Remember where someone is in an episode. Times are in seconds. */
export function saveProgress(anime, episode, time, duration) {
  const { number, canonicalTitle, thumbnail } = episode.attributes;
  progress.put({
    anime: toCardAnime(anime),
    episode: number,
    title: canonicalTitle,
    image: thumbnail?.original,
    time,
    duration,
  });
}
