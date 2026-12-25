"use client";

import { useEffect, useRef, useState } from "react";

const INTRO_SECONDS = 85;
const TICK_MS = 250;
const SAVE_EVERY_SECONDS = 5;

/**
 * Simulated playback. Kitsu has no video files, so the timeline advances while
 * "playing" and freezes on pause.
 * @param {string} episodeId  Playback starts over when this changes.
 * @param {number} duration   Episode length in seconds.
 * @param {Function} [getStartTime]  () => seconds to resume from, read when an episode opens.
 * @param {Function} [onProgress]    (time, duration) once playing, every few seconds and on pause.
 */
export function usePlayback({ episodeId, duration, autoPlay, skipIntro, loop, onEnded, getStartTime, onProgress }) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [speed, setSpeed] = useState(1);
  const hasPlayed = useRef(false);

  useEffect(() => {
    hasPlayed.current = false;
    setCurrentTime(Math.min(duration, getStartTime?.() || (skipIntro ? INTRO_SECONDS : 0)));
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

  // Reported before the end is handled below, while the finished episode is still current.
  const savePoint = currentTime >= duration ? "end" : Math.floor(currentTime / SAVE_EVERY_SECONDS);
  useEffect(() => {
    if (isPlaying) hasPlayed.current = true;
    if (hasPlayed.current && currentTime > 0) onProgress?.(currentTime, duration);
    // Only at save points and on play or pause, not on every tick.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [savePoint, isPlaying]);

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
