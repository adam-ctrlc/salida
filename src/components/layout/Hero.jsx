"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import PlayCircleIcon from "@material-symbols/svg-400/rounded/play_circle.svg";
import Info from "@material-symbols/svg-400/rounded/info.svg";
import ChevronLeft from "@material-symbols/svg-400/rounded/chevron_left.svg";
import ChevronRight from "@material-symbols/svg-400/rounded/chevron_right.svg";
import Star from "@material-symbols/svg-400/rounded/star-fill.svg";
import Calendar from "@material-symbols/svg-400/rounded/calendar_today.svg";
import Clapperboard from "@material-symbols/svg-400/rounded/movie.svg";
import { Button } from "@/components/ui/button";
import MyListButton from "@/components/features/anime/MyListButton";
import IconButton from "@/components/ui/IconButton";
import { getAnimeInfo } from "@/lib/format";

export default function Hero({ featuredAnime }) {
  const [currentSlide, setCurrentSlide] = useState(0);

  useEffect(() => {
    if (!featuredAnime || featuredAnime.length === 0) return;
    const timer = setInterval(() => {
      // Stay on this anime while its My List dialog is open
      if (document.querySelector("dialog[open]")) return;
      setCurrentSlide((prev) => (prev + 1) % featuredAnime.length);
    }, 7000);
    return () => clearInterval(timer);
  }, [currentSlide, featuredAnime]);

  if (!featuredAnime || featuredAnime.length === 0) {
    return (
      <div className="relative h-[75vh] min-h-[560px] overflow-hidden bg-gray-900 md:h-[90vh]">
        <div className="absolute inset-0 animate-pulse bg-gray-800" />
      </div>
    );
  }

  const anime = featuredAnime[currentSlide];
  if (!anime || !anime.attributes) return null;

  const goToPrevious = () =>
    setCurrentSlide((prev) => (prev - 1 + featuredAnime.length) % featuredAnime.length);
  const goToNext = () =>
    setCurrentSlide((prev) => (prev + 1) % featuredAnime.length);

  const attr = anime.attributes;
  const { title, rating, year } = getAnimeInfo(anime);
  const imageUrl =
    attr.coverImage?.large ||
    attr.coverImage?.original ||
    attr.posterImage?.large ||
    "/placeholder-hero.jpg";
  const synopsis =
    attr.synopsis?.substring(0, 180) + (attr.synopsis?.length > 180 ? "..." : "");
  const meta = [
    rating && { icon: Star, label: rating, accent: true },
    attr.showType && { icon: Clapperboard, label: attr.showType },
    year && { icon: Calendar, label: String(year) },
    attr.episodeCount && { label: `${attr.episodeCount} Episodes` },
  ].filter(Boolean);

  return (
    <div className="relative h-[75vh] min-h-[560px] w-full overflow-hidden md:h-[90vh]">
      {/* Background image with subtle zoom */}
      <div className="absolute inset-0 transition-transform duration-1000">
        <Image
          src={imageUrl}
          alt={`Background for ${title}`}
          fill
          priority
          className="animate-subtle-zoom object-cover object-center"
          style={{ opacity: 0.65 }}
          onError={(e) => {
            e.target.src = "/placeholder-hero.jpg";
          }}
        />
      </div>

      {/* Gradient overlays for legibility */}
      <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent" />
      <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/30 to-transparent" />

      {/* Vignette */}
      <div className="pointer-events-none absolute inset-0 shadow-[inset_0_0_140px_60px_rgba(0,0,0,0.7)]" />

      {/* Strong bottom fade-out into the page */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black via-black/85 to-transparent" />

      {/* Content */}
      <div className="relative z-10 h-full md:pl-20">
        <div className="container mx-auto flex h-full flex-col justify-end px-6 pb-20 md:px-8 md:pb-24">
        <div className="flex max-w-3xl flex-col gap-5">
          {/* Meta badges */}
          {meta.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              {meta.map((m, i) => {
                const MetaIcon = m.icon;
                return (
                  <span
                    key={i}
                    className={`flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold capitalize backdrop-blur-md ${
                      m.accent
                        ? "border-yellow-400/30 bg-yellow-400/10 text-yellow-300"
                        : "border-white/10 bg-white/5 text-gray-200"
                    }`}
                  >
                    {MetaIcon && (
                      <MetaIcon
                        className={`h-3.5 w-3.5 ${m.accent ? "fill-yellow-400 text-yellow-400" : ""}`}
                      />
                    )}
                    {m.label}
                  </span>
                );
              })}
            </div>
          )}

          <h1 className="text-4xl font-black leading-[0.95] tracking-tight text-white drop-shadow-2xl md:text-6xl lg:text-7xl">
            {title}
          </h1>

          {synopsis && (
            <p className="line-clamp-3 max-w-2xl text-base font-medium leading-relaxed text-gray-300/90 drop-shadow-md md:text-lg">
              {synopsis}
            </p>
          )}

          <div className="mt-2 flex flex-wrap items-center gap-2 sm:gap-3">
            <Button
              asChild
              className="group h-12 gap-2.5 rounded-full bg-violet-600 px-3.5 sm:px-7 text-sm font-bold text-white transition-all hover:-translate-y-0.5 hover:bg-violet-500 active:translate-y-0 has-[>svg]:px-3.5 sm:has-[>svg]:px-7 md:h-14 md:px-9 md:text-base md:has-[>svg]:px-9"
            >
              <Link href={`/watch/${anime.id}/1`}>
                <PlayCircleIcon className="size-5 transition-transform group-hover:scale-110" />
                Watch Now
              </Link>
            </Button>

            <Button
              asChild
              className="h-12 gap-2.5 rounded-full border border-white/15 bg-white/10 px-3.5 sm:px-7 text-sm font-bold text-white backdrop-blur-xl transition-all hover:-translate-y-0.5 hover:border-white/30 hover:bg-white/20 active:translate-y-0 has-[>svg]:px-3.5 sm:has-[>svg]:px-7 md:h-14 md:px-9 md:text-base md:has-[>svg]:px-9"
            >
              <Link href={`/detail/${anime.id}`}>
                <Info className="size-5" />
                Details
              </Link>
            </Button>
            <MyListButton anime={anime} />
          </div>
        </div>
        </div>
      </div>

      {/* Slide controls: arrows either side of the indicators */}
      {featuredAnime.length > 1 && (
        <div className="absolute bottom-4 right-6 z-20 flex items-center gap-3 md:bottom-8 md:right-12">
          <IconButton
            icon={ChevronLeft}
            label="Previous Slide"
            onClick={goToPrevious}
            className="size-11 rounded-full border border-white/15 bg-black/40 text-white hover:bg-violet-600 hover:text-white dark:hover:bg-violet-600"
            iconClassName="size-7"
          />
          {featuredAnime.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentSlide(index)}
              className={`h-1.5 cursor-pointer rounded-full transition-all duration-500 ${
                index === currentSlide
                  ? "w-10 bg-violet-500"
                  : "w-4 bg-white/30 hover:bg-white/50"
              }`}
              aria-label={`Go to slide ${index + 1}`}
              data-tooltip={`Slide ${index + 1}`}
            />
          ))}
          <IconButton
            icon={ChevronRight}
            label="Next Slide"
            onClick={goToNext}
            className="size-11 rounded-full border border-white/15 bg-black/40 text-white hover:bg-violet-600 hover:text-white dark:hover:bg-violet-600"
            iconClassName="size-7"
          />
        </div>
      )}
    </div>
  );
}
