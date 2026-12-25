"use client";

import { useCallback, useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";

// How long the player shows its placeholder when switching episodes.
const SWITCH_MS = 300;

const findEpisode = (episodes, number) =>
  episodes.find((episode) => episode.attributes.number === Number(number));

/**
 * The episode being watched, kept in step with the address bar without reloading the page.
 * An episode number that does not exist goes to the first episode.
 */
export function useCurrentEpisode(animeId, episodes) {
  const router = useRouter();
  // Unlike useParams, the path also follows pushState and the back and forward buttons.
  const [, section, , urlNumber] = usePathname().split("/");
  const isWatchUrl = section === "watch";
  const [current, setCurrent] = useState(
    () => findEpisode(episodes, urlNumber) ?? episodes[0] ?? null
  );
  const [isSwitching, setIsSwitching] = useState(false);

  useEffect(() => {
    // Already leaving for another page: keep the episode until this one is gone.
    if (!isWatchUrl) return;
    const match = findEpisode(episodes, urlNumber);
    setCurrent(match ?? episodes[0] ?? null);
    if (!match && episodes.length) {
      router.replace(`/watch/${animeId}/${episodes[0].attributes.number}`);
    }
  }, [episodes, urlNumber, isWatchUrl, animeId, router]);

  useEffect(() => {
    if (!isSwitching) return undefined;
    const timer = setTimeout(() => setIsSwitching(false), SWITCH_MS);
    return () => clearTimeout(timer);
  }, [isSwitching]);

  const selectEpisode = useCallback(
    (number) => {
      const next = findEpisode(episodes, number);
      if (!next || next.id === current?.id) return;
      setIsSwitching(true);
      setCurrent(next);
      window.history.pushState({}, "", `/watch/${animeId}/${number}`);
    },
    [animeId, episodes, current]
  );

  const index = episodes.findIndex((episode) => episode.id === current?.id);
  const previous = episodes[index - 1];
  const next = index === -1 ? undefined : episodes[index + 1];

  return { current, previous, next, isSwitching, selectEpisode };
}
