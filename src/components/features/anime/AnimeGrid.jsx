import { cn } from "@/lib/utils";

// Single source of truth for the anime poster grid so every route
// (home sections, listing pages, search, related) stays in sync.
export const ANIME_GRID_CLASS =
  "grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-5 md:gap-4 lg:grid-cols-6 xl:grid-cols-7 2xl:grid-cols-8";

export default function AnimeGrid({ className, children }) {
  return <div className={cn(ANIME_GRID_CLASS, className)}>{children}</div>;
}
