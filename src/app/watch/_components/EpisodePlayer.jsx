"use client";

import { useEffect, useRef, useState } from "react";
import Play from "@material-symbols/svg-400/rounded/play_arrow-fill.svg";
import Pause from "@material-symbols/svg-400/rounded/pause-fill.svg";
import Volume2 from "@material-symbols/svg-400/rounded/volume_up.svg";
import Volume1 from "@material-symbols/svg-400/rounded/volume_down.svg";
import VolumeX from "@material-symbols/svg-400/rounded/volume_off.svg";
import Maximize from "@material-symbols/svg-400/rounded/fullscreen.svg";
import Minimize from "@material-symbols/svg-400/rounded/fullscreen_exit.svg";
import RotateCcw from "@material-symbols/svg-400/rounded/replay_10.svg";
import RotateCw from "@material-symbols/svg-400/rounded/forward_10.svg";
import SkipBack from "@material-symbols/svg-400/rounded/skip_previous-fill.svg";
import SkipForward from "@material-symbols/svg-400/rounded/skip_next-fill.svg";
import Captions from "@material-symbols/svg-400/rounded/closed_caption.svg";
import Gauge from "@material-symbols/svg-400/rounded/speed.svg";
import IconButton from "@/components/ui/IconButton";
import { Slider } from "@/components/ui/slider";
import { useFullscreen } from "@/hooks/useFullscreen";
import { usePlayback } from "@/hooks/usePlayback";
import { cn } from "@/lib/utils";
import { PLAYER_CONTROLS_BOTTOM } from "./player-size";

const PLAYBACK_SPEEDS = [0.5, 0.75, 1, 1.25, 1.5, 2];
const SUBTITLE_TRACKS = ["Off", "English", "Spanish", "Japanese"];

const nextOption = (options, current) => options[(options.indexOf(current) + 1) % options.length];

const formatTime = (seconds) =>
  `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;

export default function EpisodePlayer({
  episode,
  anime,
  // Left out when there is no such episode.
  onNext,
  onPrev,
  autoPlay = false,
  autoNext = false,
  skipIntro = false,
  loop = false,
  playbackOptions = [],
  onControlsVisibleChange,
}) {
  const videoRef = useRef(null);
  const containerRef = useRef(null);
  const controlsTimeoutRef = useRef(null);
  const [isMuted, setIsMuted] = useState(false);
  const [volume, setVolume] = useState(1);
  const [subtitle, setSubtitle] = useState("Off");
  const [showControls, setShowControls] = useState(true);
  const [isFullscreen, toggleFullscreen] = useFullscreen(containerRef);

  const { number, canonicalTitle, thumbnail, length } = episode.attributes;
  const { posterImage } = anime.attributes;
  const duration = (length || 24) * 60;
  const { isPlaying, togglePlay, currentTime, seekTo, seekBy, speed, setSpeed } = usePlayback({
    episodeId: episode.id,
    duration,
    autoPlay,
    skipIntro,
    loop,
    onEnded: autoNext ? onNext : undefined,
  });

  const silent = isMuted || volume === 0;
  const VolumeIcon = silent ? VolumeX : volume < 0.5 ? Volume1 : Volume2;

  const changeVolume = (value) => {
    videoRef.current.volume = value;
    videoRef.current.muted = value === 0;
    setVolume(value);
    setIsMuted(value === 0);
  };

  const toggleMute = () => {
    if (silent) {
      changeVolume(volume || 1);
    } else {
      videoRef.current.muted = true;
      setIsMuted(true);
    }
  };

  // Moving the mouse shows the controls; they leave after 3 seconds of stillness.
  const handleMouseMove = () => {
    setShowControls(true);
    clearTimeout(controlsTimeoutRef.current);
    controlsTimeoutRef.current = setTimeout(() => setShowControls(false), 3000);
  };
  useEffect(() => () => clearTimeout(controlsTimeoutRef.current), []);

  // The episode row on the page fades together with the controls.
  const controlsVisible = showControls || !isPlaying;
  useEffect(() => {
    onControlsVisibleChange?.(controlsVisible);
  }, [controlsVisible, onControlsVisibleChange]);

  const smallButton = "size-8 md:size-10";
  const smallIcon = "size-5 md:size-6";
  const optionClass =
    "flex h-8 cursor-pointer items-center gap-2 whitespace-nowrap rounded-full px-2 text-xs font-bold text-white/80 transition-colors hover:bg-white/10 hover:text-white md:h-10 md:px-3 md:text-sm";

  return (
    <div
      ref={containerRef}
      className='group relative h-full w-full overflow-hidden bg-black'
      onMouseMove={handleMouseMove}
      onMouseLeave={() => setShowControls(false)}
    >
      {/* Video Element. Phones stop it partway behind the episode row to avoid a tall crop */}
      <div className={cn("absolute inset-x-0 top-0", isFullscreen ? "bottom-0" : "bottom-36 md:bottom-0")}>
        <video
          ref={videoRef}
          className={`h-full w-full cursor-pointer ${isFullscreen ? 'object-contain' : 'object-cover'}`}
          poster={thumbnail?.original || posterImage?.large || posterImage?.original}
          onClick={togglePlay}
        >
          Your browser does not support the video tag.
        </video>
        {!isFullscreen && (
          <>
            {/* Always melts the bottom edge into the page */}
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-black to-transparent" />
            {/* Darker backing for the controls and episode row; leaves with them */}
            <div
              className={cn(
                "pointer-events-none absolute inset-x-0 bottom-0 h-[85%] bg-gradient-to-t from-black via-black/70 via-60% to-transparent transition-opacity duration-500 md:h-[34rem]",
                controlsVisible ? "opacity-100" : "opacity-0"
              )}
            />
          </>
        )}
      </div>

      {/* Darkens the top edge so the transparent header stays readable */}
      {!isFullscreen && (
        <div className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-black/70 to-transparent" />
      )}

      {/* Controls */}
      <div className={`absolute left-0 right-0 pb-3 pt-10 ${isFullscreen ? 'bottom-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent md:pb-6' : `${PLAYER_CONTROLS_BOTTOM} md:pl-20`} transition-opacity duration-300 ${controlsVisible ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}>
        <div className={`flex flex-col gap-2 px-4 md:gap-4 md:px-6 ${isFullscreen ? "" : "container mx-auto"}`}>
          {/* Seek Bar */}
          <div className="px-1 md:px-2">
            <Slider
              value={[currentTime]}
              max={duration}
              step={0.1}
              onValueChange={([time]) => seekTo(time)}
              className="cursor-pointer"
            />
          </div>

          <div data-tooltip-gap="30" className="flex items-center justify-between gap-2">
            <div className="flex min-w-0 flex-1 items-center gap-1 md:gap-2">
              <IconButton icon={SkipBack} label="Previous Episode" onClick={onPrev} disabled={!onPrev} className={smallButton} iconClassName={smallIcon} />
              <IconButton icon={RotateCcw} label="Back 10 Seconds" onClick={() => seekBy(-10)} className="hidden lg:inline-flex" />
              <IconButton icon={isPlaying ? Pause : Play} label={isPlaying ? "Pause" : "Play"} onClick={togglePlay} className="size-9 text-white md:size-10" iconClassName="size-6 md:size-7" />
              <IconButton icon={RotateCw} label="Forward 10 Seconds" onClick={() => seekBy(10)} className="hidden lg:inline-flex" />
              <IconButton icon={SkipForward} label="Next Episode" onClick={onNext} disabled={!onNext} className={smallButton} iconClassName={smallIcon} />

              {/* Volume. The slider expands on hover */}
              <div className="group/vol ml-1 hidden items-center sm:flex">
                <IconButton icon={VolumeIcon} label={silent ? "Unmute" : "Mute"} onClick={toggleMute} />
                <div className="w-0 overflow-hidden opacity-0 transition-all duration-300 group-hover/vol:w-24 group-hover/vol:opacity-100 group-focus-within/vol:w-24 group-focus-within/vol:opacity-100">
                  <Slider
                    value={[silent ? 0 : volume * 100]}
                    max={100}
                    step={1}
                    onValueChange={([value]) => changeVolume(value / 100)}
                    className="w-20 cursor-pointer"
                    aria-label="Volume"
                  />
                </div>
              </div>

              <div className="text-white/90 text-[10px] md:text-sm font-black tracking-tighter ml-1 md:ml-2">
                <span className="text-violet-300">{formatTime(currentTime)}</span>
                <span className="mx-1 opacity-40">/</span>
                <span className="opacity-80">{formatTime(duration)}</span>
              </div>
              <span className="ml-2 whitespace-nowrap text-xs font-bold text-white md:ml-3 md:text-sm">
                Episode {number}
              </span>
              {canonicalTitle && (
                <span className="hidden min-w-0 truncate text-sm font-medium text-white/80 xl:block">
                  {canonicalTitle}
                </span>
              )}
            </div>

            <div className="flex shrink-0 items-center gap-1 md:gap-2">
              {/* Smaller screens show these as switches below the player */}
              <div className="hidden items-center gap-1 lg:flex">
                {playbackOptions.map(({ key, label, icon, checked, onChange }) => (
                  <IconButton
                    key={key}
                    icon={icon}
                    label={label}
                    tooltip={`${label}: ${checked ? "On" : "Off"}`}
                    active={checked}
                    onClick={() => onChange(!checked)}
                  />
                ))}
              </div>
              {/* Each click moves to the next option, so no menu is needed */}
              <button
                type="button"
                onClick={() => setSubtitle(nextOption(SUBTITLE_TRACKS, subtitle))}
                data-tooltip="Change Subtitles"
                aria-label={`Subtitles: ${subtitle}`}
                className={optionClass}
              >
                <Captions className="size-5 md:size-6" />
                <span className="hidden xl:inline">{subtitle === "Off" ? "Subtitles Off" : subtitle}</span>
              </button>
              <button
                type="button"
                onClick={() => setSpeed(nextOption(PLAYBACK_SPEEDS, speed))}
                data-tooltip="Change Speed"
                aria-label={`Playback speed: ${speed}x`}
                className={optionClass}
              >
                <Gauge className="hidden size-6 lg:block" />
                {speed}x
              </button>

              <IconButton icon={isFullscreen ? Minimize : Maximize} label={isFullscreen ? "Exit Fullscreen" : "Fullscreen"} onClick={toggleFullscreen} className={smallButton} iconClassName={smallIcon} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
