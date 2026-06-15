'use client';

import { useState, useRef, useEffect } from 'react';
import {
  Play,
  Pause,
  Volume2,
  Volume1,
  VolumeX,
  Film,
  Loader2,
  Maximize,
  Minimize,
  RotateCcw,
  RotateCw,
  SkipBack,
  SkipForward,
  Settings,
  Captions,
  Gauge,
  Check,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Badge } from "@/components/ui/badge";

const PLAYBACK_SPEEDS = [0.5, 0.75, 1, 1.25, 1.5, 2];
const SUBTITLE_TRACKS = ["Off", "English", "Spanish", "Japanese"];

export default function EpisodePlayer({
  episode,
  anime,
  onNext,
  onPrev,
  hasNext = false,
  hasPrev = false,
  autoPlay = false,
  autoNext = false,
  skipIntro = false,
  loop = false,
}) {
  const INTRO_SECONDS = 85;
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [volume, setVolume] = useState(1);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [loading, setLoading] = useState(false);
  const [videoError, setVideoError] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const [showSettings, setShowSettings] = useState(false);
  const [settingsView, setSettingsView] = useState("main"); // main | subtitles | speed
  const [playbackRate, setPlaybackRate] = useState(1);
  const [subtitle, setSubtitle] = useState("Off");
  const [isFullscreen, setIsFullscreen] = useState(false);
  const videoRef = useRef(null);
  const containerRef = useRef(null);
  const controlsTimeoutRef = useRef(null);

  const placeholderThumbnail =
    episode.attributes.thumbnail?.original ||
    anime.attributes.posterImage?.large ||
    anime.attributes.posterImage?.original;

  const episodeTitle =
    episode.attributes.canonicalTitle || `Episode ${episode.attributes.number}`;

  // No real stream is available (Kitsu doesn't expose video URLs), so the player
  // simulates playback: the timeline advances while "playing" and freezes on pause.
  const simulatedDuration = (episode.attributes.length || 24) * 60;

  // Reset whenever the episode changes (autostart if Autoplay is on, skip the
  // intro if Skip intro is on).
  useEffect(() => {
    setCurrentTime(skipIntro ? Math.min(INTRO_SECONDS, simulatedDuration) : 0);
    setIsPlaying(autoPlay);
    setDuration(simulatedDuration);
    // autoPlay/skipIntro intentionally excluded: toggling them shouldn't restart.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [episode.id, simulatedDuration]);

  // Advance the playhead while playing (scaled by playback speed).
  useEffect(() => {
    if (!isPlaying) return undefined;
    const TICK_MS = 250;
    const id = setInterval(() => {
      setCurrentTime((t) =>
        Math.min(duration, t + (TICK_MS / 1000) * playbackRate)
      );
    }, TICK_MS);
    return () => clearInterval(id);
  }, [isPlaying, playbackRate, duration]);

  // On reaching the end: loop, advance to the next episode, or just stop.
  useEffect(() => {
    if (isPlaying && duration > 0 && currentTime >= duration) {
      if (loop) {
        setCurrentTime(0); // replay, keep playing
      } else {
        setIsPlaying(false);
        if (autoNext && hasNext) onNext?.();
      }
    }
  }, [currentTime, duration, isPlaying, loop, autoNext, hasNext, onNext]);

  // Track fullscreen changes (incl. when the user presses Esc).
  useEffect(() => {
    const handleFullscreenChange = () =>
      setIsFullscreen(document.fullscreenElement === containerRef.current);
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () =>
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  const togglePlay = () => {
    if (videoError) return;
    // Restart from the beginning if the episode has "ended".
    if (!isPlaying && currentTime >= duration) setCurrentTime(0);
    setIsPlaying((p) => !p);
  };

  const seekBy = (delta) =>
    setCurrentTime((t) => Math.min(duration, Math.max(0, t + delta)));

  const toggleMute = () => {
    if (videoError) return;
    const video = videoRef.current;
    if (!video) return;
    if (isMuted || volume === 0) {
      const restore = volume === 0 ? 1 : volume;
      video.muted = false;
      video.volume = restore;
      setVolume(restore);
      setIsMuted(false);
    } else {
      video.muted = true;
      setIsMuted(true);
    }
  };

  const handleVolumeChange = (value) => {
    const v = value[0] / 100;
    const video = videoRef.current;
    if (video) {
      video.volume = v;
      video.muted = v === 0;
    }
    setVolume(v);
    setIsMuted(v === 0);
  };

  const changeSpeed = (rate) => {
    if (videoRef.current) videoRef.current.playbackRate = rate;
    setPlaybackRate(rate);
  };

  const selectSubtitle = (label) => {
    const video = videoRef.current;
    if (video?.textTracks?.length) {
      for (const track of video.textTracks) {
        track.mode =
          label !== "Off" && track.label === label ? "showing" : "hidden";
      }
    }
    setSubtitle(label);
  };

  const toggleFullscreen = () => {
    if (document.fullscreenElement) {
      document.exitFullscreen?.();
    } else {
      containerRef.current?.requestFullscreen?.();
    }
  };

  const openSettings = () => {
    setSettingsView("main");
    setShowSettings((s) => !s);
  };

  const handleSliderChange = (value) => {
    setCurrentTime(value[0]);
  };

  const formatTime = (timeInSeconds) => {
    if (isNaN(timeInSeconds)) return '0:00';
    const minutes = Math.floor(timeInSeconds / 60);
    const seconds = Math.floor(timeInSeconds % 60);
    return `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;
  };

  const handleMouseMove = () => {
    setShowControls(true);
    if (controlsTimeoutRef.current) clearTimeout(controlsTimeoutRef.current);
    controlsTimeoutRef.current = setTimeout(() => {
      if (isPlaying && !showSettings) setShowControls(false);
    }, 3000);
  };

  const VolumeIcon = isMuted || volume === 0 ? VolumeX : volume < 0.5 ? Volume1 : Volume2;
  const controlsVisible = showControls || showSettings;
  const rowClass =
    "flex w-full items-center justify-between rounded-lg px-3 py-2 text-sm font-medium text-gray-200 transition-colors hover:bg-white/5";
  const optionClass =
    "flex w-full items-center justify-between rounded-lg px-3 py-2 text-sm transition-colors hover:bg-white/5";

  return (
    <div
      ref={containerRef}
      className='group relative bg-black rounded-2xl overflow-hidden aspect-video shadow-2xl ring-1 ring-white/10'
      onMouseMove={handleMouseMove}
      onMouseLeave={() => isPlaying && !showSettings && setShowControls(false)}
    >
      {/* Video Element */}
      {!videoError && (
        <video
          ref={videoRef}
          className='w-full h-full object-contain cursor-pointer'
          poster={placeholderThumbnail}
          onClick={togglePlay}
        >
          Your browser does not support the video tag.
        </video>
      )}

      {/* Error State */}
      {videoError && (
        <div className='absolute inset-0 flex flex-col items-center justify-center bg-[#0a0a0a] p-8 text-center'>
          {placeholderThumbnail && (
            <div
              className='absolute inset-0 bg-center bg-cover opacity-10 blur-sm'
              style={{ backgroundImage: `url(${placeholderThumbnail})` }}
            />
          )}
          <div className="relative z-10 flex flex-col gap-4">
            <Film className='h-16 w-16 text-gray-700 mx-auto' />
            <h3 className='text-2xl font-black text-white tracking-tight'>Video Not Available</h3>
            <p className='text-gray-500 max-w-sm mx-auto text-sm leading-relaxed'>
              This is a demonstration. Content for <span className="text-purple-400 font-bold">{episodeTitle}</span> is currently unavailable in this preview.
            </p>
          </div>
        </div>
      )}

      {/* Loading State */}
      {loading && !videoError && (
        <div className='absolute inset-0 flex items-center justify-center bg-black/60 backdrop-blur-sm'>
          <Loader2 className='h-12 w-12 text-purple-500 animate-spin' />
        </div>
      )}

      {/* Top Bar Info */}
      <div className={`absolute top-0 left-0 right-0 p-4 md:p-6 bg-gradient-to-b from-black/80 to-transparent transition-opacity duration-300 ${controlsVisible ? 'opacity-100' : 'opacity-0'}`}>
        <div className="flex items-center gap-3 md:gap-4">
          <Badge className="bg-purple-600 text-white border-none font-black px-2 md:px-3 py-0.5 md:py-1 text-[10px] md:text-xs">
            EP {episode.attributes.number}
          </Badge>
          <h4 className="text-white text-sm md:text-base font-bold truncate drop-shadow-md">{episodeTitle}</h4>
        </div>
      </div>

      {/* Controls */}
      {!videoError && (
        <div className={`absolute bottom-0 left-0 right-0 p-3 md:p-6 bg-gradient-to-t from-black/90 via-black/40 to-transparent transition-opacity duration-300 ${controlsVisible ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}>
          <div className="flex flex-col gap-2 md:gap-4">
            {/* Seek Bar */}
            <div className="px-1 md:px-2">
              <Slider
                value={[currentTime]}
                max={duration || 100}
                step={0.1}
                onValueChange={handleSliderChange}
                className="cursor-pointer"
              />
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1 md:gap-2">
                {/* Previous episode */}
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={onPrev}
                  disabled={!hasPrev}
                  title="Previous episode"
                  className="text-white/70 hover:text-white hover:bg-white/10 rounded-xl h-8 w-8 md:h-10 md:w-10 disabled:opacity-30 disabled:pointer-events-none"
                >
                  <SkipBack className="h-4 w-4 md:h-5 md:w-5 fill-current" />
                </Button>

                <Button variant="ghost" size="icon" onClick={() => seekBy(-10)} title="Rewind 10s" className="hidden sm:inline-flex text-white/70 hover:text-white hover:bg-white/10 rounded-xl h-8 w-8 md:h-10 md:w-10">
                  <RotateCcw className="h-4 w-4 md:h-5 md:w-5" />
                </Button>

                <Button variant="ghost" size="icon" onClick={togglePlay} title="Play/Pause" className="text-white hover:bg-white/10 rounded-xl h-9 w-9 md:h-10 md:w-10">
                  {isPlaying ? <Pause className="h-5 w-5 md:h-6 md:w-6 fill-white" /> : <Play className="h-5 w-5 md:h-6 md:w-6 fill-white" />}
                </Button>

                <Button variant="ghost" size="icon" onClick={() => seekBy(10)} title="Forward 10s" className="hidden sm:inline-flex text-white/70 hover:text-white hover:bg-white/10 rounded-xl h-8 w-8 md:h-10 md:w-10">
                  <RotateCw className="h-4 w-4 md:h-5 md:w-5" />
                </Button>

                {/* Next episode */}
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={onNext}
                  disabled={!hasNext}
                  title="Next episode"
                  className="text-white/70 hover:text-white hover:bg-white/10 rounded-xl h-8 w-8 md:h-10 md:w-10 disabled:opacity-30 disabled:pointer-events-none"
                >
                  <SkipForward className="h-4 w-4 md:h-5 md:w-5 fill-current" />
                </Button>

                {/* Volume — slider expands on hover */}
                <div className="group/vol hidden sm:flex items-center ml-1">
                  <Button variant="ghost" size="icon" onClick={toggleMute} title="Mute" className="text-white hover:bg-white/10 rounded-xl h-10 w-10">
                    <VolumeIcon className="h-6 w-6" />
                  </Button>
                  <div className="w-0 overflow-hidden opacity-0 transition-all duration-300 group-hover/vol:w-24 group-hover/vol:opacity-100 group-focus-within/vol:w-24 group-focus-within/vol:opacity-100">
                    <Slider
                      value={[isMuted ? 0 : volume * 100]}
                      max={100}
                      step={1}
                      onValueChange={handleVolumeChange}
                      className="w-20 cursor-pointer"
                      aria-label="Volume"
                    />
                  </div>
                </div>

                <div className="text-white/90 text-[10px] md:text-sm font-black tracking-tighter ml-1 md:ml-2">
                  <span className="text-purple-400">{formatTime(currentTime)}</span>
                  <span className="mx-1 opacity-40">/</span>
                  <span className="opacity-60">{formatTime(duration)}</span>
                </div>
              </div>

              <div className="flex items-center gap-1 md:gap-2">
                {/* Settings menu (click to open) */}
                <div className="relative">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={openSettings}
                    title="Settings"
                    className={`text-white/70 hover:text-white hover:bg-white/10 rounded-xl h-8 w-8 md:h-10 md:w-10 ${showSettings ? 'bg-white/10 text-white' : ''}`}
                  >
                    <Settings className={`h-4 w-4 md:h-5 md:w-5 transition-transform duration-300 ${showSettings ? 'rotate-90' : ''}`} />
                  </Button>

                  {showSettings && (
                    <>
                      <div className="fixed inset-0 z-10" onClick={() => setShowSettings(false)} />
                      <div className="absolute bottom-full right-0 z-20 mb-3 w-60 overflow-hidden rounded-xl border border-white/10 bg-[#121212]/95 p-1.5 shadow-2xl backdrop-blur-xl">
                        {settingsView === "main" && (
                          <>
                            <button onClick={() => setSettingsView("subtitles")} className={rowClass}>
                              <span className="flex items-center gap-2.5">
                                <Captions className="h-4 w-4 text-purple-400" />
                                Subtitles
                              </span>
                              <span className="flex items-center gap-1 text-xs text-gray-400">
                                {subtitle}
                                <ChevronRight className="h-4 w-4" />
                              </span>
                            </button>
                            <button onClick={() => setSettingsView("speed")} className={rowClass}>
                              <span className="flex items-center gap-2.5">
                                <Gauge className="h-4 w-4 text-purple-400" />
                                Playback Speed
                              </span>
                              <span className="flex items-center gap-1 text-xs text-gray-400">
                                {playbackRate === 1 ? "Normal" : `${playbackRate}x`}
                                <ChevronRight className="h-4 w-4" />
                              </span>
                            </button>
                          </>
                        )}

                        {settingsView === "subtitles" && (
                          <>
                            <button onClick={() => setSettingsView("main")} className="mb-1 flex w-full items-center gap-2 rounded-lg px-2 py-2 text-xs font-black uppercase tracking-wider text-gray-400 transition-colors hover:bg-white/5">
                              <ChevronLeft className="h-4 w-4" />
                              Subtitles
                            </button>
                            <div className="mb-1 h-px bg-white/5" />
                            {SUBTITLE_TRACKS.map((track) => (
                              <button key={track} onClick={() => selectSubtitle(track)} className={optionClass}>
                                <span className={subtitle === track ? "font-bold text-purple-400" : "text-gray-200"}>
                                  {track}
                                </span>
                                {subtitle === track && <Check className="h-4 w-4 text-purple-400" />}
                              </button>
                            ))}
                          </>
                        )}

                        {settingsView === "speed" && (
                          <>
                            <button onClick={() => setSettingsView("main")} className="mb-1 flex w-full items-center gap-2 rounded-lg px-2 py-2 text-xs font-black uppercase tracking-wider text-gray-400 transition-colors hover:bg-white/5">
                              <ChevronLeft className="h-4 w-4" />
                              Playback Speed
                            </button>
                            <div className="mb-1 h-px bg-white/5" />
                            {PLAYBACK_SPEEDS.map((s) => (
                              <button key={s} onClick={() => changeSpeed(s)} className={optionClass}>
                                <span className={playbackRate === s ? "font-bold text-purple-400" : "text-gray-200"}>
                                  {s === 1 ? "Normal" : `${s}x`}
                                </span>
                                {playbackRate === s && <Check className="h-4 w-4 text-purple-400" />}
                              </button>
                            ))}
                          </>
                        )}
                      </div>
                    </>
                  )}
                </div>

                <Button variant="ghost" size="icon" onClick={toggleFullscreen} title={isFullscreen ? "Exit fullscreen" : "Fullscreen"} className="text-white/70 hover:text-white hover:bg-white/10 rounded-xl h-8 w-8 md:h-10 md:w-10">
                  {isFullscreen ? <Minimize className="h-4 w-4 md:h-5 md:w-5" /> : <Maximize className="h-4 w-4 md:h-5 md:w-5" />}
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
