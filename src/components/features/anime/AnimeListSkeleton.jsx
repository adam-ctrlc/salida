import AnimeCardSkeleton from "@/components/features/anime/AnimeCardSkeleton";
import AnimeGrid from "@/components/features/anime/AnimeGrid";
import { Skeleton } from "@/components/ui/skeleton";

/** Same outline as AnimePaginatedList, so nothing jumps when the real list takes over. */
export default function AnimeListSkeleton({ title, description }) {
  return (
    <div className="min-h-screen px-2 pb-10 pt-4 md:px-4">
      <h1 className="break-words text-3xl font-black tracking-tight text-white md:text-5xl">{title}</h1>
      <p className="mt-2 text-base text-gray-400">{description}</p>
      <div className="mb-5 mt-4 flex flex-wrap gap-2">
        <Skeleton className="h-11 w-full rounded-full lg:w-auto lg:flex-1" />
        <Skeleton className="h-11 w-full rounded-full lg:w-[28rem]" />
      </div>
      <AnimeGrid>
        {Array.from({ length: 16 }).map((_, index) => (
          <AnimeCardSkeleton key={index} />
        ))}
      </AnimeGrid>
    </div>
  );
}
