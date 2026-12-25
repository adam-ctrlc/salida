"use client";

import AnimeRow from "@/components/features/anime/AnimeRow";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import SectionHeading from "@/components/ui/SectionHeading";
import { useApi } from "@/hooks/useApi";
import { getFranchise } from "@/lib/anime-service";
import { getAnimeInfo } from "@/lib/format";

export default function Franchise({
  animeId,
  className,
  gridClassName = "sm:grid-cols-2 lg:grid-cols-3",
}) {
  const { data: relationships, loading } = useApi(
    () => getFranchise(animeId),
    [animeId],
    { enabled: !!animeId, initialData: [] }
  );

  if (!loading && relationships.length === 0) return null;

  return (
    <section className={className}>
      <SectionHeading title="Franchise" />
      <ul className={cn("grid gap-x-8 gap-y-4", gridClassName)}>
        {loading
          ? [0, 1, 2].map((i) => (
              <li key={i} className="flex items-center gap-4">
                <Skeleton className="h-20 w-14 shrink-0 rounded-xl" />
                <Skeleton className="h-4 w-full rounded-full" />
              </li>
            ))
          : relationships.map(({ id, attributes, destination }) => {
              const { showType, year } = getAnimeInfo(destination);
              const role = attributes?.role?.replace(/_/g, " ");
              return (
                <li key={id}>
                  <AnimeRow anime={destination}>
                    {role && <span className="font-bold capitalize text-violet-400">{role}</span>}
                    {showType && <span className="capitalize">{showType}</span>}
                    {year && <span>{year}</span>}
                  </AnimeRow>
                </li>
              );
            })}
      </ul>
    </section>
  );
}
