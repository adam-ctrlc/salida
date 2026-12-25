"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import SearchIcon from "@material-symbols/svg-400/rounded/search.svg";
import SearchOffIcon from "@material-symbols/svg-400/rounded/search_off.svg";
import AnimeCard from "./AnimeCard";
import AnimeGrid from "./AnimeGrid";
import AnimeCardSkeleton from "./AnimeCardSkeleton";
import Pagination from "@/components/ui/Pagination";
import SectionHeading from "@/components/ui/SectionHeading";
import Select from "@/components/ui/Select";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import ErrorDisplay from "@/components/status/ErrorDisplay";
import { useApi } from "@/hooks/useApi";
import { getAnimeList } from "@/lib/anime-service";
import { cn } from "@/lib/utils";

// Values in each list are the ones Kitsu expects.
const GENRES = [
  { value: "action", label: "Action" },
  { value: "adventure", label: "Adventure" },
  { value: "comedy", label: "Comedy" },
  { value: "drama", label: "Drama" },
  { value: "fantasy", label: "Fantasy" },
  { value: "horror", label: "Horror" },
  { value: "mecha", label: "Mecha" },
  { value: "music", label: "Music" },
  { value: "mystery", label: "Mystery" },
  { value: "romance", label: "Romance" },
  { value: "science-fiction", label: "Science Fiction" },
  { value: "slice-of-life", label: "Slice of Life" },
  { value: "sports", label: "Sports" },
  { value: "supernatural", label: "Supernatural" },
  { value: "thriller", label: "Thriller" },
];

const TYPES = [
  { value: "TV", label: "TV" },
  { value: "movie", label: "Movie" },
  { value: "OVA", label: "OVA" },
  { value: "ONA", label: "ONA" },
  { value: "special", label: "Special" },
];

const currentYear = new Date().getFullYear();
const YEARS = Array.from({ length: currentYear - 1959 }, (_, i) => {
  const value = String(currentYear - i);
  return { value, label: value };
});

const option = (value, label) => ({ value, label });

// Every filter a listing page can show, keyed by its name in the URL.
// "param" is the Kitsu filter it maps to; "sortBy" sets the order instead.
const FILTERS = {
  genre: { label: "Genre", param: "categories", options: GENRES },
  type: { label: "Type", param: "subtype", options: TYPES },
  year: { label: "Year", param: "seasonYear", options: YEARS },
  season: {
    label: "Season",
    anyLabel: "Season",
    param: "season",
    options: [option("winter", "Winter"), option("spring", "Spring"), option("summer", "Summer"), option("fall", "Fall")],
  },
  status: {
    label: "Status",
    param: "status",
    options: [option("current", "Airing"), option("finished", "Finished"), option("upcoming", "Upcoming")],
  },
  ageRating: {
    label: "Age",
    param: "ageRating",
    options: [option("G", "G, All Ages"), option("PG", "PG, Teens"), option("R", "R, 17 and Over")],
  },
  sortBy: {
    label: "Sort",
    anyLabel: "Best Match",
    options: [option("popularity", "Most Popular"), option("rating", "Top Rated"), option("year", "Newest")],
  },
};

const SORTS = { popularity: "-userCount", rating: "-averageRating", year: "-startDate" };

export default function AnimePaginatedList({
  title,
  description,
  searchLabel,
  endpoint,
  filteredEndpoint = endpoint,
  filteredNote,
  filters = ["genre", "type", "year"],
  defaultSort,
  // Search page: the query is the page's subject, so clearing filters keeps it.
  keepQuery = false,
  suggestions = [],
  itemsPerPage = 24,
  // First unfiltered page, already fetched by the server.
  firstPage = null,
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const currentPage = Math.max(1, parseInt(searchParams.get("page") || "1", 10) || 1);
  const query = searchParams.get("q") || "";
  const values = Object.fromEntries(filters.map((key) => [key, searchParams.get(key) || ""]));
  const hasFilters = Object.values(values).some(Boolean);
  const isFiltered = Boolean(query) || hasFilters;
  const activeEndpoint = isFiltered ? filteredEndpoint : endpoint;

  const { data, loading, error, refetch } = useApi(
    () => {
      const filter = query ? { text: query } : {};
      filters.forEach((key) => {
        if (values[key] && FILTERS[key].param) filter[FILTERS[key].param] = values[key];
      });
      const sort = SORTS[values.sortBy] || (query ? undefined : defaultSort);
      return getAnimeList({
        endpoint: activeEndpoint,
        apiParams: { filter, ...(sort && { sort }) },
        page: currentPage,
        itemsPerPage,
      });
    },
    [activeEndpoint, query, JSON.stringify(values), currentPage, itemsPerPage],
    {
      initialData: { items: [], total: 0, totalPages: 1 },
      preloaded: isFiltered || currentPage > 1 ? undefined : firstPage,
    }
  );

  // The URL holds the filters, so they survive a refresh, sharing and the back button.
  const updateParams = useCallback(
    (changes) => {
      const params = new URLSearchParams(searchParams);
      params.delete("page");
      Object.entries(changes).forEach(([key, value]) => {
        if (value) params.set(key, value);
        else params.delete(key);
      });
      const next = params.toString();
      router.replace(next ? `${pathname}?${next}` : pathname, { scroll: false });
    },
    [pathname, router, searchParams]
  );

  const [input, setInput] = useState(query);
  const submittedQuery = useRef(query);

  // Follow changes made outside the box, such as the back button.
  useEffect(() => {
    if (query === submittedQuery.current) return;
    submittedQuery.current = query;
    setInput(query);
  }, [query]);

  // Search shortly after typing stops.
  useEffect(() => {
    const value = input.trim();
    if (value === query) return;
    const timer = setTimeout(() => {
      submittedQuery.current = value;
      updateParams({ q: value });
    }, 400);
    return () => clearTimeout(timer);
  }, [input, query, updateParams]);

  const clearFilters = () => {
    const nextQuery = keepQuery ? query : "";
    submittedQuery.current = nextQuery;
    setInput(nextQuery);
    router.replace(nextQuery ? `${pathname}?q=${encodeURIComponent(nextQuery)}` : pathname, {
      scroll: false,
    });
  };

  // Scroll back to the top when the page changes (pagination sits at the bottom).
  const mounted = useRef(false);
  useEffect(() => {
    if (mounted.current) {
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      mounted.current = true;
    }
  }, [currentPage]);

  const { items, total, totalPages } = data;
  // With many filters, the search box gets a row of its own.
  const stacked = filters.length > 3;

  return (
    <div className="min-h-screen px-2 pb-10 pt-4 md:px-4">
      <h1 className="break-words text-3xl font-black tracking-tight text-white md:text-5xl">{title}</h1>
      <div className="mt-2 flex flex-wrap items-center justify-between gap-x-6 gap-y-1">
        <p className="text-base text-gray-400">{description}</p>
        <div className="flex min-h-5 flex-wrap items-center gap-x-4 text-sm text-gray-400" aria-live="polite">
          {!loading && !error && (
            <p>
              <span className="font-bold text-white">{total.toLocaleString("en-US")}</span>{" "}
              {isFiltered ? (total === 1 ? "match" : "matches") : "anime"}
              {isFiltered && filteredNote && `. ${filteredNote}`}
            </p>
          )}
          {(hasFilters || (query && !keepQuery)) && (
            <button
              type="button"
              onClick={clearFilters}
              className="cursor-pointer font-bold text-violet-300 transition-colors hover:text-white"
            >
              Clear Filters
            </button>
          )}
        </div>
      </div>

      <div className="mb-5 mt-4 flex flex-wrap gap-2">
        <div className={cn("relative w-full", !stacked && "lg:w-auto lg:flex-1")}>
          <SearchIcon className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-gray-400" />
          <Input
            type="search"
            aria-label={searchLabel}
            placeholder={searchLabel}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            className="h-11 rounded-full border-0 bg-white/10 pl-12 pr-5 text-white placeholder:text-gray-400 focus-visible:ring-2 focus-visible:ring-violet-400 dark:bg-white/10"
          />
        </div>
        {filters.map((key) => {
          const { label, anyLabel = `Any ${label}`, options } = FILTERS[key];
          return (
            <Select
              key={key}
              ariaLabel={label}
              value={values[key]}
              onChange={(value) => updateParams({ [key]: value })}
              options={[option("", anyLabel), ...options]}
              className={cn("min-w-0 flex-1", stacked ? "basis-[30%] lg:basis-0" : "lg:w-36 lg:flex-none")}
              triggerClassName="h-11! border-0 bg-white/10 px-3 text-xs sm:px-5 sm:text-sm dark:bg-white/10 dark:hover:bg-white/15"
            />
          );
        })}
      </div>

      {error ? (
        <ErrorDisplay title="Error" message={error} retryAction={refetch} />
      ) : loading ? (
        <AnimeGrid>
          {Array.from({ length: 16 }).map((_, index) => (
            <AnimeCardSkeleton key={index} />
          ))}
        </AnimeGrid>
      ) : items.length === 0 ? (
        <>
          <div className="flex flex-col items-center px-4 py-16 text-center md:py-20" role="status">
            <SearchOffIcon className="size-20 text-violet-500 md:size-24" />
            <h2 className="mt-4 text-3xl font-black tracking-tight text-white md:text-5xl">No Anime Found</h2>
            <p className="mt-3 max-w-md text-base text-gray-300 md:text-lg">
              {hasFilters ? "Try another title, or remove a filter." : "Check the spelling, or try another title."}
            </p>
            <Button
              onClick={hasFilters ? clearFilters : () => router.push("/popular")}
              className="mt-6 h-12 cursor-pointer rounded-full bg-violet-600 px-8 text-base font-bold text-white hover:bg-violet-500"
            >
              {hasFilters ? "Clear Filters" : "Browse Popular Anime"}
            </Button>
          </div>
          {suggestions.length > 0 && (
            <section>
              <SectionHeading title="Popular Anime" />
              <AnimeGrid>
                {suggestions.slice(0, 7).map((anime, index) => (
                  // The seventh only shows where the grid is seven wide.
                  <div key={anime.id} className={index === 6 ? "hidden xl:block" : undefined}>
                    <AnimeCard anime={anime} />
                  </div>
                ))}
              </AnimeGrid>
            </section>
          )}
        </>
      ) : (
        <>
          <AnimeGrid>
            {items.map((anime, index) => (
              <AnimeCard key={anime.id} anime={{ ...anime, priority: index < 8 }} />
            ))}
          </AnimeGrid>
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            hasNextPage={currentPage < totalPages}
            hasPreviousPage={currentPage > 1}
          />
        </>
      )}
    </div>
  );
}
