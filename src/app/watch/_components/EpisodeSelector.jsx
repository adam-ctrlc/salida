"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Play from "@material-symbols/svg-400/rounded/play_arrow-fill.svg";
import Search from "@material-symbols/svg-400/rounded/search.svg";
import LayoutGrid from "@material-symbols/svg-400/rounded/grid_view.svg";
import List from "@material-symbols/svg-400/rounded/format_list_bulleted.svg";
import Hash from "@material-symbols/svg-400/rounded/tag.svg";
import Expand from "@material-symbols/svg-400/rounded/open_in_full.svg";
import CheckIcon from "@material-symbols/svg-400/rounded/check_circle-fill.svg";
import Close from "@material-symbols/svg-400/rounded/close.svg";
import ChevronLeft from "@material-symbols/svg-400/rounded/chevron_left.svg";
import ChevronRight from "@material-symbols/svg-400/rounded/chevron_right.svg";
import ArtImage from "@/components/ui/ArtImage";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import IconButton from "@/components/ui/IconButton";
import SectionHeading from "@/components/ui/SectionHeading";
import { formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";

const VIEW_MODES = [
  { key: "grid", label: "Grid View", icon: LayoutGrid },
  { key: "list", label: "List View", icon: List },
  { key: "numbers", label: "Number View", icon: Hash },
];

const LIST_CLASS = {
  grid: "grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-3 lg:grid-cols-5",
  list: "grid gap-4 sm:grid-cols-2 lg:grid-cols-3",
  numbers: "grid grid-cols-[repeat(auto-fill,minmax(3rem,1fr))] gap-2",
};

const getTitle = (episode) =>
  episode.attributes.canonicalTitle || `Episode ${episode.attributes.number}`;

function EpisodeThumbnail({ episode, anime, isCurrent, sizes }) {
  const src = episode.attributes.thumbnail?.original || anime.attributes.posterImage?.small;

  return (
    <span className="relative block aspect-video w-full overflow-hidden rounded-xl bg-white/10">
      <ArtImage
        src={src}
        kind={isCurrent ? "none" : "anime"}
        seed={episode.id}
        sizes={sizes}
        className="object-cover transition-transform duration-500 group-hover:scale-105"
      />
      {isCurrent && (
        <span className="absolute inset-0 flex items-center justify-center bg-black/50">
          <Play className="size-8 text-white" />
        </span>
      )}
    </span>
  );
}

function EpisodeButton({ episode, anime, isCurrent, isWatched, onSelect, view, sizes }) {
  const { number, airdate } = episode.attributes;
  const title = getTitle(episode);
  const buttonProps = {
    type: "button",
    onClick: () => onSelect(number),
    "aria-current": isCurrent ? "true" : undefined,
  };
  const focusClass = "outline-none focus-visible:ring-2 focus-visible:ring-violet-300";

  if (view === "numbers") {
    return (
      <button
        {...buttonProps}
        aria-label={`Episode ${number}: ${title}${isWatched ? ", watched" : ""}`}
        data-tooltip={title}
        className={cn(
          "flex aspect-square w-full cursor-pointer items-center justify-center rounded-full text-sm font-bold transition-colors",
          focusClass,
          isCurrent
            ? "bg-violet-600 text-white"
            : isWatched
              ? "bg-violet-500/25 text-violet-200 hover:bg-violet-500/40 hover:text-white"
              : "bg-white/10 text-gray-300 hover:bg-white/20 hover:text-white"
        )}
      >
        {number}
      </button>
    );
  }

  const isList = view === "list";
  return (
    <button
      {...buttonProps}
      className={cn(
        "group flex w-full cursor-pointer rounded-xl text-left",
        focusClass,
        isList ? "items-center gap-3" : "flex-col gap-2"
      )}
    >
      <span className={isList ? "w-32 shrink-0" : "w-full"}>
        <EpisodeThumbnail episode={episode} anime={anime} isCurrent={isCurrent} sizes={sizes} />
      </span>
      <span className="min-w-0 flex-1">
        <span
          className={cn(
            "line-clamp-2 text-sm font-bold leading-snug transition-colors",
            isCurrent ? "text-violet-300" : "text-white group-hover:text-violet-300"
          )}
        >
          {title}
        </span>
        <span className="mt-1 flex flex-wrap gap-x-2.5 text-xs text-gray-300">
          <span className="font-bold text-violet-300">Ep {number}</span>
          {airdate && <span>{formatDate(airdate)}</span>}
          {isWatched && (
            <span className="flex items-center gap-1">
              <CheckIcon className="size-4 text-violet-300" />
              Watched
            </span>
          )}
        </span>
      </span>
    </button>
  );
}

// The popped-out list: every episode at once, with search and other views.
function EpisodeDialog({ episodes, currentEpisodeId, watched, onSelect, onClose, anime }) {
  const dialogRef = useRef(null);
  const listRef = useRef(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [viewMode, setViewMode] = useState("grid");

  // Season buttons appear only when the show spans more than one season.
  const seasons = [
    ...new Set(episodes.map((e) => e.attributes.seasonNumber).filter((s) => s != null)),
  ].sort((a, b) => a - b);
  const [season, setSeason] = useState(
    () => episodes.find((e) => e.id === currentEpisodeId)?.attributes.seasonNumber ?? seasons[0]
  );

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog.open) dialog.showModal();
  }, []);

  // Open on the playing episode.
  useEffect(() => {
    const list = listRef.current;
    const current = list?.querySelector('[aria-current="true"]');
    if (!current) return;
    const offset = current.getBoundingClientRect().top - list.getBoundingClientRect().top;
    list.scrollTop += offset - list.clientHeight / 3;
  }, [viewMode, season]);

  const current = episodes.find((e) => e.id === currentEpisodeId);
  const backdrop =
    current?.attributes.thumbnail?.original ||
    anime.attributes.coverImage?.large ||
    anime.attributes.posterImage?.large;

  const query = searchQuery.trim().toLowerCase();
  const visible = episodes.filter((episode) => {
    if (seasons.length > 1 && episode.attributes.seasonNumber !== season) return false;
    return (
      getTitle(episode).toLowerCase().includes(query) ||
      String(episode.attributes.number ?? "").includes(query)
    );
  });

  return (
    <dialog
      ref={dialogRef}
      aria-label="All episodes"
      onClose={onClose}
      onClick={(e) => e.target === dialogRef.current && dialogRef.current.close()}
      className="m-auto h-[85dvh] max-h-none w-[calc(100%-1.5rem)] max-w-6xl overflow-hidden rounded-2xl bg-neutral-950 text-white backdrop:bg-black/60 backdrop:backdrop-blur-sm"
    >
      {/* The playing episode's art, blurred, so the panel feels part of the video */}
      {backdrop && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <Image src={backdrop} alt="" fill sizes="640px" className="scale-125 object-cover blur-2xl" />
          <div className="absolute inset-0 bg-black/60" />
        </div>
      )}

      <div className="relative flex h-full flex-col gap-4 p-4 md:p-6">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-2xl font-black tracking-tight">All Episodes</h2>
          <IconButton icon={Close} label="Close" onClick={() => dialogRef.current.close()} />
        </div>

        <div className="flex items-center gap-2">
          <div className="relative min-w-0 flex-1">
            <Search className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-gray-200" />
            <Input
              type="search"
              aria-label="Search episodes"
              placeholder={`Search ${episodes.length} episodes`}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="h-11 rounded-full border-0 bg-white/10 pl-12 pr-5 text-white placeholder:text-gray-200 focus-visible:ring-2 focus-visible:ring-violet-400 dark:bg-white/10"
            />
          </div>
          {VIEW_MODES.map(({ key, label, icon }) => (
            <IconButton
              key={key}
              icon={icon}
              label={label}
              active={viewMode === key}
              onClick={() => setViewMode(key)}
              iconClassName="size-5"
            />
          ))}
        </div>

        {seasons.length > 1 && (
          <div className="flex flex-wrap gap-2">
            {seasons.map((s) => (
              <Button
                key={s}
                variant="ghost"
                onClick={() => setSeason(s)}
                aria-pressed={season === s}
                className={cn(
                  "h-9 rounded-full px-4 text-sm font-bold",
                  season === s
                    ? "bg-violet-600 text-white hover:bg-violet-600 dark:hover:bg-violet-600"
                    : "bg-white/10 text-gray-300 hover:bg-white/20 hover:text-white"
                )}
              >
                Season {s}
              </Button>
            ))}
          </div>
        )}

        <div ref={listRef} className="custom-scrollbar min-h-0 flex-1 overflow-y-auto p-1">
          {visible.length === 0 ? (
            <p className="py-16 text-center text-lg font-bold text-gray-300">
              No episodes match your search.
            </p>
          ) : (
            <ul className={LIST_CLASS[viewMode]}>
              {visible.map((episode) => (
                <li key={episode.id}>
                  <EpisodeButton
                    episode={episode}
                    anime={anime}
                    isCurrent={episode.id === currentEpisodeId}
                    isWatched={watched.has(episode.attributes.number)}
                    onSelect={(number) => {
                      onSelect(number);
                      dialogRef.current.close();
                    }}
                    view={viewMode}
                    sizes={viewMode === "list" ? "128px" : "(max-width: 640px) 50vw, 220px"}
                  />
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </dialog>
  );
}

// Episodes kept ready on either side of the ones in view.
const EXTRA_EPISODES = 8;

// One sideways-scrolling row under the player, which can pop out into the full list.
export default function EpisodeSelector({ episodes, currentEpisodeId, watched, onSelectEpisode, anime }) {
  const [isOpen, setIsOpen] = useState(false);
  const rowRef = useRef(null);
  const currentIndex = episodes.findIndex(({ id }) => id === currentEpisodeId);
  // Long shows have 200 episodes, so only those near the view are drawn; the rest hold their place.
  const [drawn, setDrawn] = useState([currentIndex - EXTRA_EPISODES, currentIndex + EXTRA_EPISODES]);

  const drawVisible = () => {
    const row = rowRef.current;
    const step = row.scrollWidth / episodes.length;
    const first = Math.max(0, Math.floor(row.scrollLeft / step));
    const last = Math.min(episodes.length - 1, Math.ceil((row.scrollLeft + row.clientWidth) / step));
    setDrawn((range) => {
      const isReady = Math.max(0, first - 2) >= range[0] && Math.min(episodes.length - 1, last + 2) <= range[1];
      return isReady ? range : [first - EXTRA_EPISODES, last + EXTRA_EPISODES];
    });
  };

  // Keep the playing episode in view inside the row, without moving the page.
  useEffect(() => {
    const row = rowRef.current;
    const current = row?.children[currentIndex];
    if (!current) return;
    const offset = current.getBoundingClientRect().left - row.getBoundingClientRect().left;
    row.scrollTo({ left: row.scrollLeft + offset - row.clientWidth / 3, behavior: "smooth" });
  }, [currentIndex]);

  // Wide screens show more than the first guess
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(drawVisible, []);

  const scrollRow = (direction) => {
    const row = rowRef.current;
    row.scrollBy({ left: direction * row.clientWidth * 0.8, behavior: "smooth" });
  };

  const arrowClass = "hidden size-9 sm:inline-flex";

  return (
    <section>
      <SectionHeading
        title="Episodes"
        className="mb-4"
        action={
          <div className="flex items-center gap-1">
            <IconButton icon={ChevronLeft} label="Scroll Left" onClick={() => scrollRow(-1)} className={arrowClass} />
            <IconButton icon={ChevronRight} label="Scroll Right" onClick={() => scrollRow(1)} className={arrowClass} />
            <Button
              variant="ghost"
              onClick={() => setIsOpen(true)}
              aria-haspopup="dialog"
              className="h-9 gap-2 rounded-full px-3 text-sm font-bold text-violet-300 hover:bg-white/10 hover:text-white"
            >
              View All {episodes.length}
              <Expand className="size-4" />
            </Button>
          </div>
        }
      />

      <ul
        ref={rowRef}
        onScroll={drawVisible}
        className="custom-scrollbar flex gap-4 overflow-x-auto p-1 pb-3"
      >
        {episodes.map((episode, index) => (
          <li key={episode.id} className="min-h-40 w-40 shrink-0 sm:min-h-46 sm:w-52">
            {index >= drawn[0] && index <= drawn[1] && (
              <EpisodeButton
                episode={episode}
                anime={anime}
                isCurrent={episode.id === currentEpisodeId}
                isWatched={watched.has(episode.attributes.number)}
                onSelect={onSelectEpisode}
                view="grid"
                sizes="208px"
              />
            )}
          </li>
        ))}
      </ul>

      {isOpen && (
        <EpisodeDialog
          episodes={episodes}
          currentEpisodeId={currentEpisodeId}
          watched={watched}
          onSelect={onSelectEpisode}
          onClose={() => setIsOpen(false)}
          anime={anime}
        />
      )}
    </section>
  );
}
