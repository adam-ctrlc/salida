"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  PlayCircleIcon,
  Info,
  ChevronLeft,
  ChevronRight,
  Star,
  Calendar,
  Clapperboard,
} from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Hero({ featuredAnime }) {
  const [currentSlide, setCurrentSlide] = useState(0);

  useEffect(() => {
    if (!featuredAnime || featuredAnime.length === 0) return;
    const timer = setTimeout(() => {
      setCurrentSlide((prev) => (prev + 1) % featuredAnime.length);
    }, 7000);
    return () => clearTimeout(timer);
  }, [currentSlide, featuredAnime]);

  if (!featuredAnime || featuredAnime.length === 0) {
    return (
      <div className="relative h-[60vh] overflow-hidden bg-gray-900 md:h-[80vh]">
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
  const title = attr.titles?.en || attr.titles?.en_jp || attr.canonicalTitle;
  const imageUrl =
    attr.coverImage?.large ||
    attr.coverImage?.original ||
    attr.posterImage?.large ||
    "/placeholder-cover.png";
  const synopsis =
    attr.synopsis?.substring(0, 180) + (attr.synopsis?.length > 180 ? "..." : "");
  const rating = attr.averageRating
    ? (parseFloat(attr.averageRating) / 10).toFixed(1)
    : null;
  const year = attr.startDate ? new Date(attr.startDate).getFullYear() : null;

  const meta = [
    rating && { icon: Star, label: rating, accent: true },
    attr.showType && { icon: Clapperboard, label: attr.showType.toUpperCase() },
    year && { icon: Calendar, label: String(year) },
    attr.episodeCount && { label: `${attr.episodeCount} Episodes` },
  ].filter(Boolean);

  return (
    <div className="relative h-[60vh] w-full overflow-hidden md:h-[80vh]">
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
            e.target.src = "/placeholder-cover.png";
          }}
        />
      </div>

      {/* Gradient overlays for legibility */}
      <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent" />
      <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/30 to-transparent" />
      <div className="absolute inset-0 bg-purple-900/10 mix-blend-overlay" />

      {/* Texture + vignette */}
      <div className="bg-dots mask-fade pointer-events-none absolute inset-0 opacity-40" />
      <div className="pointer-events-none absolute inset-0 shadow-[inset_0_0_140px_60px_rgba(0,0,0,0.7)]" />

      {/* Strong bottom fade-out into the page */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black via-black/85 to-transparent" />

      {/* Content */}
      <div className="container relative z-10 mx-auto flex h-full flex-col justify-end px-6 pb-16 md:px-12 md:pb-24">
        <div className="flex max-w-3xl flex-col gap-5">
          {/* Meta badges */}
          {meta.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              {meta.map((m, i) => {
                const MetaIcon = m.icon;
                return (
                  <span
                    key={i}
                    className={`flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold backdrop-blur-md ${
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

          <div className="mt-2 flex flex-wrap items-center gap-3">
            <Button
              asChild
              className="group h-12 gap-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 px-7 text-sm font-bold tracking-wide text-white shadow-lg shadow-purple-900/40 transition-all hover:-translate-y-0.5 hover:from-purple-500 hover:to-pink-500 hover:shadow-xl hover:shadow-purple-800/50 active:translate-y-0 has-[>svg]:px-7 md:h-14 md:px-9 md:text-base md:has-[>svg]:px-9"
            >
              <Link href={`/watch/${anime.id}/1`}>
                <PlayCircleIcon className="size-5 transition-transform group-hover:scale-110" />
                Watch Now
              </Link>
            </Button>

            <Button
              asChild
              className="h-12 gap-2.5 rounded-xl border border-white/15 bg-white/10 px-7 text-sm font-bold tracking-wide text-white backdrop-blur-xl transition-all hover:-translate-y-0.5 hover:border-white/30 hover:bg-white/20 active:translate-y-0 has-[>svg]:px-7 md:h-14 md:px-9 md:text-base md:has-[>svg]:px-9"
            >
              <Link href={`/detail/${anime.id}`}>
                <Info className="size-5" />
                Details
              </Link>
            </Button>
          </div>
        </div>
      </div>

      {/* Navigation arrows */}
      {featuredAnime.length > 1 && (
        <div className="pointer-events-none absolute inset-x-0 top-1/2 z-20 flex -translate-y-1/2 justify-between px-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              goToPrevious();
            }}
            className="pointer-events-auto h-12 w-12 rounded-full border border-white/5 bg-black/20 text-white backdrop-blur-md transition-all hover:bg-black/40"
          >
            <ChevronLeft className="h-7 w-7" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              goToNext();
            }}
            className="pointer-events-auto h-12 w-12 rounded-full border border-white/5 bg-black/20 text-white backdrop-blur-md transition-all hover:bg-black/40"
          >
            <ChevronRight className="h-7 w-7" />
          </Button>
        </div>
      )}

      {/* Slide indicators */}
      {featuredAnime.length > 1 && (
        <div className="absolute bottom-6 right-8 z-20 flex gap-2 md:bottom-8 md:right-12">
          {featuredAnime.map((_, index) => (
            <button
              key={index}
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setCurrentSlide(index);
              }}
              className={`h-1.5 cursor-pointer rounded-full transition-all duration-500 ${
                index === currentSlide
                  ? "w-12 bg-purple-500"
                  : "w-4 bg-white/20 hover:bg-white/40"
              }`}
              aria-label={`Go to slide ${index + 1}`}
            />
          ))}
        </div>
      )}
    </div>
  );
}
