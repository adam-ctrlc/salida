"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import useSWR from "swr";
import SearchIcon from "@material-symbols/svg-400/rounded/search.svg";
import ImageSearchIcon from "@material-symbols/svg-400/rounded/image_search.svg";
import ArtImage from "@/components/ui/ArtImage";
import { Input } from "@/components/ui/input";
import { apiFetch } from "@/lib/api";
import { getAnimeInfo } from "@/lib/format";
import { cn } from "@/lib/utils";

const MIN_LENGTH = 2;

/**
 * Search field with suggestions while you type.
 * @param {boolean} [props.shortcut]  Focus it when "/" is pressed, and show that hint.
 * @param {boolean} [props.inline]    Suggestions push the content down instead of floating.
 * @param {Function} [props.onNavigate]  Called when a search or suggestion is opened.
 */
export default function SearchBox({ id, shortcut = false, inline = false, onNavigate, className }) {
  const router = useRouter();
  const inputRef = useRef(null);
  const [query, setQuery] = useState("");
  const [settledQuery, setSettledQuery] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);

  const text = query.trim();
  const listId = `${id}-suggestions`;

  useEffect(() => {
    const timer = setTimeout(() => setSettledQuery(text), 250);
    return () => clearTimeout(timer);
  }, [text]);

  const { data, isLoading } = useSWR(
    settledQuery.length >= MIN_LENGTH ? `/suggest?q=${encodeURIComponent(settledQuery)}` : null,
    apiFetch,
    { keepPreviousData: true, revalidateOnFocus: false, shouldRetryOnError: false }
  );

  // "/" focuses the field, unless the user is already typing somewhere.
  useEffect(() => {
    if (!shortcut) return undefined;
    const onKeyDown = (e) => {
      if (e.key !== "/" || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.target.closest?.("input, textarea, select, [contenteditable]")) return;
      e.preventDefault();
      inputRef.current?.focus();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [shortcut]);

  const showList = isOpen && text.length >= MIN_LENGTH && Boolean(data?.length);

  const open = (href) => {
    setQuery("");
    setIsOpen(false);
    setActiveIndex(-1);
    inputRef.current?.blur();
    router.push(href);
    onNavigate?.();
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (showList && data[activeIndex]) open(`/detail/${data[activeIndex].id}`);
    else if (text) open(`/search?q=${encodeURIComponent(text)}`);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Escape") setIsOpen(false);
    if (!showList || (e.key !== "ArrowDown" && e.key !== "ArrowUp")) return;
    e.preventDefault();
    // One step past either end returns to the text itself (-1).
    const step = e.key === "ArrowDown" ? 1 : -1;
    const count = data.length + 1;
    setActiveIndex((index) => ((index + 1 + step + count) % count) - 1);
  };

  return (
    <div
      className={cn("relative", className)}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setIsOpen(false)}
    >
      <form
        onSubmit={handleSubmit}
        role="search"
        className="group flex h-11 items-stretch overflow-hidden rounded-full bg-white/10 transition-shadow focus-within:ring-2 focus-within:ring-violet-400"
      >
        <label htmlFor={id} className="sr-only">
          Search anime
        </label>
        <Input
          ref={inputRef}
          id={id}
          name="q"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setIsOpen(true);
            setActiveIndex(-1);
          }}
          onFocus={() => setIsOpen(true)}
          onKeyDown={handleKeyDown}
          placeholder="Search anime..."
          autoComplete="off"
          role="combobox"
          aria-expanded={showList}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={showList && activeIndex >= 0 ? `${listId}-${activeIndex}` : undefined}
          className="h-full min-w-0 flex-1 border-0 bg-transparent pl-5 pr-2 text-white shadow-none [text-shadow:inherit] placeholder:text-gray-100 focus-visible:ring-0 dark:bg-transparent"
        />
        {shortcut && (
          <kbd className="mr-1 hidden size-6 shrink-0 items-center justify-center self-center rounded-full bg-white/10 font-sans text-xs font-bold text-violet-200 group-focus-within:invisible lg:flex">
            /
          </kbd>
        )}
        <Link
          href="/find"
          onClick={onNavigate}
          aria-label="Find by image"
          data-tooltip="Find by Image"
          className="mr-1 flex size-9 shrink-0 items-center justify-center self-center rounded-full text-gray-100 outline-none hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-violet-300"
        >
          <ImageSearchIcon className="size-5" />
        </Link>
        <button
          type="submit"
          aria-label="Search"
          data-tooltip="Search"
          className="flex w-14 shrink-0 cursor-pointer items-center justify-center bg-violet-600 text-white outline-none transition-colors hover:bg-violet-500 focus-visible:bg-violet-500"
        >
          <SearchIcon className="size-6" />
        </button>
      </form>

      {showList && (
        <ul
          id={listId}
          role="listbox"
          aria-label="Suggestions"
          className={cn(
            "flex flex-col gap-1 rounded-2xl p-2 transition-opacity [text-shadow:none]",
            inline ? "mt-2" : "absolute inset-x-0 top-full mt-2 bg-neutral-950 shadow-xl shadow-black/60",
            isLoading && "opacity-60"
          )}
        >
          {data.map((anime, index) => {
            const { title, poster, year, showType, rating } = getAnimeInfo(anime);
            return (
              <li
                key={anime.id}
                id={`${listId}-${index}`}
                role="option"
                aria-selected={index === activeIndex}
                // Keeps the focus in the field, so the list is still there for the click
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => open(`/detail/${anime.id}`)}
                onMouseEnter={() => setActiveIndex(index)}
                className={cn(
                  "flex cursor-pointer items-center gap-3 rounded-xl p-2",
                  index === activeIndex && "bg-white/10"
                )}
              >
                <span className="relative h-14 w-10 shrink-0 overflow-hidden rounded-lg bg-white/10">
                  <ArtImage src={poster} seed={title} sizes="40px" className="object-cover" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-bold text-white">{title}</span>
                  <span className="mt-0.5 block truncate text-xs text-gray-400">
                    {[showType && (showType.length > 3 ? showType[0].toUpperCase() + showType.slice(1) : showType), year, rating && `${rating} out of 10`]
                      .filter(Boolean)
                      .join(", ")}
                  </span>
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
