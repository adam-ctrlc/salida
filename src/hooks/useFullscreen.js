"use client";

import { useCallback, useEffect, useState } from "react";

/** Whether the ref's element is fullscreen (also after Esc), and a function to toggle it. */
export function useFullscreen(ref) {
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    const onChange = () => setIsFullscreen(document.fullscreenElement === ref.current);
    document.addEventListener("fullscreenchange", onChange);
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, [ref]);

  const toggleFullscreen = useCallback(() => {
    if (document.fullscreenElement) document.exitFullscreen?.();
    else ref.current?.requestFullscreen?.();
  }, [ref]);

  return [isFullscreen, toggleFullscreen];
}
