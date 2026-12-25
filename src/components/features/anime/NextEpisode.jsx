"use client";

import { useEffect, useState } from "react";
import { formatCountdown } from "@/lib/format";

/** "Episode 13 in 2 days". Shows nothing for anime that aren't airing. */
export default function NextEpisode({ nextEpisode }) {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 60_000);
    return () => clearInterval(id);
  }, []);

  if (!nextEpisode || nextEpisode.airingAt * 1000 <= now) return null;

  return (
    <time
      dateTime={new Date(nextEpisode.airingAt * 1000).toISOString()}
      className="font-bold text-violet-300"
    >
      Episode {nextEpisode.episode} {formatCountdown(nextEpisode.airingAt, now)}
    </time>
  );
}
