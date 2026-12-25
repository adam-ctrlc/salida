import { cn } from "@/lib/utils";

// Single source of truth for the anime poster grid so every route
// (home sections, listing pages, search, related) stays in sync.
export const ANIME_GRID_CLASS =
  "grid grid-cols-2 gap-x-3 gap-y-5 sm:grid-cols-3 md:grid-cols-4 md:gap-4 lg:grid-cols-5 xl:grid-cols-7 2xl:grid-cols-8";

export default function AnimeGrid({ className, children }) {
  return <div className={cn(ANIME_GRID_CLASS, className)}>{children}</div>;
}
