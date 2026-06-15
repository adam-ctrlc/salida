"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import queryString from "query-string";
import AnimeCard from "@/components/features/anime/AnimeCard";
import AnimeGrid from "@/components/features/anime/AnimeGrid";
import AnimeCardSkeleton from "@/components/features/anime/AnimeCardSkeleton";
import Select from "@/components/ui/Select";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Filter, X, Search as SearchIcon } from "lucide-react";
import { useApi } from "@/hooks/useApi";
import { searchAnime } from "@/lib/anime-service";

function SearchResults() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const query = searchParams.get("q");

  const [showFilters, setShowFilters] = useState(false);
  const [searchInput, setSearchInput] = useState(query || "");
  const [filters, setFilters] = useState({
    status: searchParams.get("status") || "",
    ageRating: searchParams.get("ageRating") || "",
    season: searchParams.get("season") || "",
    year: searchParams.get("year") || "",
    sortBy: searchParams.get("sortBy") || "relevance",
  });

  // Keep the inline search field in sync if the query changes elsewhere (navbar).
  useEffect(() => {
    setSearchInput(query || "");
  }, [query]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const q = searchInput.trim();
    if (!q) return;
    // Keep any active filters when running a new search.
    const params = { q, ...filters };
    Object.keys(params).forEach((key) => {
      if (
        key !== "q" &&
        (!params[key] || (key === "sortBy" && params[key] === "relevance"))
      ) {
        delete params[key];
      }
    });
    router.push(queryString.stringifyUrl({ url: "/search", query: params }));
  };

  // Filtering & sorting happen server-side (via Kitsu), so a refetch runs
  // whenever the query or any filter changes — results aren't capped to a
  // single page of matches the way client-side filtering was.
  const { data: results, loading, error } = useApi(
    () =>
      searchAnime(query, {
        limit: 30,
        status: filters.status,
        ageRating: filters.ageRating,
        season: filters.season,
        year: filters.year,
        sortBy: filters.sortBy,
      }),
    [
      query,
      filters.status,
      filters.ageRating,
      filters.season,
      filters.year,
      filters.sortBy,
    ],
    { enabled: !!query, initialData: [] }
  );

  const handleFilterChange = (filterType, value) => {
    const newFilters = {
      ...filters,
      [filterType]: value,
    };

    setFilters(newFilters);

    const updatedParams = {
      q: query,
      ...newFilters,
    };

    Object.keys(updatedParams).forEach((key) => {
      if (key !== "q") {
        if (!updatedParams[key] || updatedParams[key] === "") {
          delete updatedParams[key];
        } else if (key === "sortBy" && updatedParams[key] === "relevance") {
          delete updatedParams[key];
        }
      }
    });

    const newUrl = queryString.stringifyUrl({
      url: "/search",
      query: updatedParams,
    });

    router.replace(newUrl);
  };

  const clearFilters = () => {
    const clearedFilters = {
      status: "",
      ageRating: "",
      season: "",
      year: "",
      sortBy: "relevance",
    };

    setFilters(clearedFilters);

    const newUrl = queryString.stringifyUrl({
      url: "/search",
      query: { q: query },
    });

    router.replace(newUrl);
  };

  const hasActiveFilters = Object.values(filters).some(
    (value) => value && value !== "relevance"
  );

  const currentYear = new Date().getFullYear();
  const yearOptions = Array.from(
    { length: currentYear - 1959 },
    (_, i) => currentYear - i
  );

  return (
    <div className="min-h-screen bg-transparent py-24 md:py-32">
      <div className="container mx-auto px-4">
        <div className="mb-8 flex flex-col gap-5">
          <h1 className="text-3xl md:text-5xl font-black text-white tracking-tight">
            {query ? (
              <>
                Results for{" "}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-500">
                  "{query}"
                </span>
              </>
            ) : (
              "Search Anime"
            )}
          </h1>

          {/* Inline search — refine without going back to the navbar */}
          <form onSubmit={handleSearchSubmit} className="flex flex-col gap-3 sm:flex-row">
            <div className="group relative flex-1">
              <SearchIcon className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-500 transition-colors group-focus-within:text-purple-400" />
              <label htmlFor="page-search" className="sr-only">
                Search anime
              </label>
              <Input
                id="page-search"
                name="q"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search anime..."
                className="h-12 w-full rounded-xl border-white/10 bg-black/30 pl-12 text-white placeholder:text-gray-500 focus-visible:ring-purple-500/50"
              />
            </div>
            <Button
              type="submit"
              size="icon"
              aria-label="Search"
              className="h-12 w-12 shrink-0 rounded-xl bg-purple-600 text-white hover:bg-purple-700"
            >
              <SearchIcon className="h-5 w-5" />
            </Button>
            {query && (
              <Button
                type="button"
                onClick={() => setShowFilters(!showFilters)}
                variant={showFilters ? "secondary" : "outline"}
                className={`h-12 gap-2 rounded-xl border-white/10 px-6 ${showFilters ? "border-purple-500/50 bg-purple-600 text-white hover:bg-purple-700" : "bg-black/20 text-gray-300 hover:bg-white/5"}`}
              >
                <Filter className="h-4 w-4" />
                <span>Filters</span>
                {hasActiveFilters && (
                  <span className="ml-1 rounded-full bg-white px-1.5 py-0.5 text-[10px] font-bold text-purple-600">
                    {Object.values(filters).filter((v) => v && v !== "relevance").length}
                  </span>
                )}
              </Button>
            )}
          </form>
        </div>

        {/* Filters Panel */}
        {showFilters && query && (
          <div className="bg-[#121212]/80 backdrop-blur-xl border border-white/10 rounded-2xl p-6 mb-8 shadow-2xl animate-in slide-in-from-top-4 duration-300">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <Filter className="h-5 w-5 text-purple-500" />
                Filter Options
              </h2>
              {hasActiveFilters && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={clearFilters}
                  className="text-gray-400 hover:text-white hover:bg-white/5 h-8 rounded-lg"
                >
                  <X className="h-4 w-4 mr-2" />
                  Clear all
                </Button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
              <Select
                label="Sort by"
                value={filters.sortBy}
                onChange={(value) => handleFilterChange("sortBy", value)}
                options={[
                  { value: "relevance", label: "Relevance" },
                  { value: "rating", label: "Rating" },
                  { value: "year", label: "Year" },
                  { value: "popularity", label: "Popularity" },
                ]}
              />

              <Select
                label="Status"
                value={filters.status}
                onChange={(value) => handleFilterChange("status", value)}
                placeholder="All"
                options={[
                  { value: "", label: "All" },
                  { value: "finished", label: "Finished" },
                  { value: "current", label: "Airing" },
                  { value: "upcoming", label: "Upcoming" },
                ]}
              />

              <Select
                label="Age Rating"
                value={filters.ageRating}
                onChange={(value) => handleFilterChange("ageRating", value)}
                placeholder="All"
                options={[
                  { value: "", label: "All" },
                  { value: "G", label: "G - All Ages" },
                  { value: "PG", label: "PG - Children" },
                  { value: "PG13", label: "PG-13 - Teens 13+" },
                  { value: "R17", label: "R - 17+ (Violence)" },
                  { value: "R18", label: "R18+ - Adults Only" },
                ]}
              />

              <Select
                label="Season"
                value={filters.season}
                onChange={(value) => handleFilterChange("season", value)}
                placeholder="All"
                options={[
                  { value: "", label: "All" },
                  { value: "spring", label: "Spring" },
                  { value: "summer", label: "Summer" },
                  { value: "fall", label: "Fall" },
                  { value: "winter", label: "Winter" },
                ]}
              />

              <Select
                label="Year"
                value={filters.year}
                onChange={(value) => handleFilterChange("year", value)}
                placeholder="All"
                options={[
                  { value: "", label: "All" },
                  ...yearOptions.map((year) => ({
                    value: year.toString(),
                    label: year.toString(),
                  })),
                ]}
              />
            </div>
          </div>
        )}

        {loading ? (
          <AnimeGrid>
            {Array.from({ length: 16 }).map((_, index) => (
              <AnimeCardSkeleton key={index} />
            ))}
          </AnimeGrid>
        ) : error ? (
          <div className="min-h-[40vh] flex items-center justify-center">
            <div className="bg-red-500/10 border border-red-500/20 text-red-200 p-8 rounded-2xl max-w-lg text-center backdrop-blur-md">
              <h2 className="text-xl font-bold mb-2">Error Searching Anime</h2>
              <p className="opacity-80">{error}</p>
            </div>
          </div>
        ) : results.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-32 opacity-70">
            <SearchIcon className="w-24 h-24 mb-6 text-gray-700" />
            <p className="text-gray-400 text-xl font-medium mb-4">
              {query
                ? hasActiveFilters
                  ? `No results found for "${query}" with current filters.`
                  : `No results found for "${query}".`
                : "Enter a search term to discover anime."}
            </p>
            {hasActiveFilters && (
              <Button
                variant="link"
                onClick={clearFilters}
                className="text-purple-400 hover:text-purple-300 font-medium h-auto p-0"
              >
                Clear filters to see all results
              </Button>
            )}
          </div>
        ) : (
          <div className="flex flex-col gap-8">
            {query && (
              <p className="text-gray-400 text-sm font-medium">
                Found{" "}
                <span className="text-white font-bold">{results.length}</span>{" "}
                result{results.length !== 1 ? "s" : ""}
                {hasActiveFilters && " with current filters"}
              </p>
            )}

            <AnimeGrid>
              {results.map((anime, index) => (
                <AnimeCard
                  key={anime.id}
                  anime={{ ...anime, priority: index < 8 }}
                />
              ))}
            </AnimeGrid>
          </div>
        )}
      </div>
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen pt-32">
          <div className="container mx-auto px-4">
            <div className="mb-8 h-12 w-64 animate-pulse rounded-xl bg-white/5"></div>
            <AnimeGrid>
              {Array.from({ length: 16 }).map((_, index) => (
                <AnimeCardSkeleton key={index} />
              ))}
            </AnimeGrid>
          </div>
        </div>
      }
    >
      <SearchResults />
    </Suspense>
  );
}
