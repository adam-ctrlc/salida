"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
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
import TrailerIcon from "@material-symbols/svg-400/rounded/smart_display.svg";
import Gauge from "@material-symbols/svg-400/rounded/speed.svg";
import { ArtPlaceholder } from "@/components/ui/ArtImage";
import IconButton from "@/components/ui/IconButton";
import { Slider } from "@/components/ui/slider";
import { useFullscreen } from "@/hooks/useFullscreen";
import { usePlayback } from "@/hooks/usePlayback";
import { formatTime } from "@/lib/format";
import { cn } from "@/lib/utils";
import { PLAYER_CONTROLS_BOTTOM, PLAYER_PICTURE } from "./player-size";

const PLAYBACK_SPEEDS = [0.5, 0.75, 1, 1.25, 1.5, 2];
const SUBTITLE_TRACKS = ["Off", "English", "Spanish", "Japanese"];

const nextOption = (options, current) => options[(options.indexOf(current) + 1) % options.length];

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
  getStartTime,
  onProgress,
  // Left out when there is no trailer.
  onPlayTrailer,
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
    getStartTime,
    onProgress,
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

  const poster = thumbnail?.original || posterImage?.large || posterImage?.original;
  const smallButton = "size-9 md:size-10";
  const optionClass =
    "flex h-9 min-w-9 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-full px-1.5 text-sm font-bold text-white/80 transition-colors hover:bg-white/10 hover:text-white md:h-10 md:px-3";

  return (
    <div
      ref={containerRef}
      className='group relative h-full w-full overflow-hidden bg-black'
      onMouseMove={handleMouseMove}
      onMouseLeave={() => setShowControls(false)}
    >
      {/* Phones show the whole picture, so blurred art fills the rest */}
      {!isFullscreen && poster && (
        <div aria-hidden="true" className="absolute inset-0 md:hidden">
          <Image src={poster} alt="" fill sizes="100vw" className="scale-125 object-cover opacity-40 blur-2xl" />
          <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-black to-transparent" />
        </div>
      )}

      <div className={cn("absolute inset-x-0", isFullscreen ? "inset-y-0" : PLAYER_PICTURE)}>
        {/* Shows through when the picture is missing or fails to load */}
        <ArtPlaceholder kind="none" />
        <video
          ref={videoRef}
          className={`relative h-full w-full cursor-pointer ${isFullscreen ? 'object-contain' : 'object-cover'}`}
          poster={poster}
          onClick={togglePlay}
        >
          Your browser does not support the video tag.
        </video>
        {!isFullscreen && (
          <>
            {/* Always melts the bottom edge into the page */}
            <div className="pointer-events-none absolute inset-x-0 bottom-0 hidden h-40 bg-gradient-to-t from-black to-transparent md:block" />
            {/* Darker backing for the controls and episode row; leaves with them */}
            <div
              className={cn(
                "pointer-events-none absolute inset-x-0 bottom-0 hidden h-[34rem] bg-gradient-to-t from-black via-black/70 via-60% to-transparent transition-opacity duration-500 md:block",
                controlsVisible ? "opacity-100" : "opacity-0"
              )}
            />
          </>
        )}
      </div>

      {/* Darkens the top edge so the transparent header stays readable */}
      {!isFullscreen && (
        <div className="pointer-events-none absolute inset-x-0 top-0 hidden h-32 bg-gradient-to-b from-black/70 to-transparent md:block" />
      )}

      {/* Controls */}
      <div
        className={cn(
          "absolute inset-x-0 pb-3 transition-opacity duration-300 md:pt-10",
          !controlsVisible && "pointer-events-none opacity-0",
          isFullscreen
            ? "bottom-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent pt-10 md:pb-6"
            : // On phones they sit below the picture, so there is no need to fade them
              cn(PLAYER_CONTROLS_BOTTOM, "max-md:pointer-events-auto max-md:opacity-100 md:pl-20")
        )}
      >
        <div className={`flex flex-col gap-2 px-6 md:gap-4 ${isFullscreen ? "" : "container mx-auto"}`}>
          {/* Seek Bar */}
          <div className="flex items-center gap-3 text-xs font-bold tabular-nums md:px-2">
            <span className="text-violet-300 md:hidden">{formatTime(currentTime)}</span>
            <Slider
              value={[currentTime]}
              max={duration}
              step={0.1}
              onValueChange={([time]) => seekTo(time)}
              className="cursor-pointer"
              aria-label="Seek"
            />
            <span className="text-white/80 md:hidden">{formatTime(duration)}</span>
          </div>

          <div data-tooltip-gap="30" className="-mx-2 flex items-center justify-between md:mx-0 md:gap-2">
            <div className="flex min-w-0 items-center md:flex-1 md:gap-2">
              <IconButton icon={SkipBack} label="Previous Episode" onClick={onPrev} disabled={!onPrev} className={smallButton} />
              <IconButton icon={RotateCcw} label="Back 10 Seconds" onClick={() => seekBy(-10)} className={cn(smallButton, "md:hidden lg:inline-flex")} />
              <IconButton icon={isPlaying ? Pause : Play} label={isPlaying ? "Pause" : "Play"} onClick={togglePlay} className="size-11 text-white md:size-10" iconClassName="size-8 md:size-7" />
              <IconButton icon={RotateCw} label="Forward 10 Seconds" onClick={() => seekBy(10)} className={cn(smallButton, "md:hidden lg:inline-flex")} />
              <IconButton icon={SkipForward} label="Next Episode" onClick={onNext} disabled={!onNext} className={smallButton} />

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

              <div className="ml-2 hidden text-sm font-black tracking-tighter text-white/90 md:block">
                <span className="text-violet-300">{formatTime(currentTime)}</span>
                <span className="mx-1 opacity-40">/</span>
                <span className="opacity-80">{formatTime(duration)}</span>
              </div>
              <span className="ml-3 hidden whitespace-nowrap text-sm font-bold text-white md:block">
                Episode {number}
              </span>
              {canonicalTitle && (
                <span className="hidden min-w-0 truncate text-sm font-medium text-white/80 xl:block">
                  {canonicalTitle}
                </span>
              )}
            </div>

            <div className="flex shrink-0 items-center md:gap-2">
              {/* Smaller screens show these below the episodes */}
              <div className="hidden items-center gap-1 lg:flex">
                {onPlayTrailer && (
                  <IconButton icon={TrailerIcon} label="Watch Trailer" onClick={onPlayTrailer} />
                )}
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
                className={cn(optionClass, "max-[350px]:hidden", subtitle !== "Off" && "text-violet-300")}
              >
                <Captions className="size-6" />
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

              <IconButton icon={isFullscreen ? Minimize : Maximize} label={isFullscreen ? "Exit Fullscreen" : "Fullscreen"} onClick={toggleFullscreen} className={smallButton} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
