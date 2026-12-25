"use client";

import { useEffect, useState } from "react";

const INTRO_SECONDS = 85;
const TICK_MS = 250;

/**
 * Simulated playback. Kitsu has no video files, so the timeline advances while
 * "playing" and freezes on pause.
 * @param {string} episodeId  Playback starts over when this changes.
 * @param {number} duration   Episode length in seconds.
 */
export function usePlayback({ episodeId, duration, autoPlay, skipIntro, loop, onEnded }) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [speed, setSpeed] = useState(1);

  useEffect(() => {
    setCurrentTime(skipIntro ? Math.min(INTRO_SECONDS, duration) : 0);
    setIsPlaying(autoPlay);
    // autoPlay/skipIntro intentionally excluded: toggling them shouldn't restart.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [episodeId, duration]);

  useEffect(() => {
    if (!isPlaying) return undefined;
    const id = setInterval(() => {
      setCurrentTime((time) => Math.min(duration, time + (TICK_MS / 1000) * speed));
    }, TICK_MS);
    return () => clearInterval(id);
  }, [isPlaying, speed, duration]);

  // On reaching the end: play again, or stop and let the page decide what's next.
  useEffect(() => {
    if (!isPlaying || currentTime < duration) return;
    if (loop) {
      setCurrentTime(0);
    } else {
      setIsPlaying(false);
      onEnded?.();
    }
  }, [currentTime, duration, isPlaying, loop, onEnded]);

  const togglePlay = () => {
    if (!isPlaying && currentTime >= duration) setCurrentTime(0);
    setIsPlaying(!isPlaying);
  };

  const seekBy = (seconds) =>
    setCurrentTime((time) => Math.min(duration, Math.max(0, time + seconds)));

  return { isPlaying, togglePlay, currentTime, seekTo: setCurrentTime, seekBy, speed, setSpeed };
}
