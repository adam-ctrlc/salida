"use client";

import AnimeCard from "@/components/features/anime/AnimeCard";
import AnimeCardSkeleton from "@/components/features/anime/AnimeCardSkeleton";
import SectionHeading from "@/components/ui/SectionHeading";
import { useApi } from "@/hooks/useApi";
import { getRelatedAnime } from "@/lib/anime-service";

export default function RelatedAnime({ animeId, categories }) {
  const { data: relatedAnime, loading, error } = useApi(
    () => getRelatedAnime(animeId, categories),
    [animeId, categories],
    { enabled: !!(categories && categories.length), initialData: [] }
  );

  let content;
  if (loading) {
    content = (
      <div className="grid grid-cols-3 gap-4 sm:grid-cols-5">
        {[...Array(5)].map((_, i) => (
          <AnimeCardSkeleton key={i} />
        ))}
      </div>
    );
  } else if (error) {
    content = (
      <p className="text-sm text-gray-400">Could not load related anime.</p>
    );
  } else if (relatedAnime.length === 0) {
    content = <p className="text-sm text-gray-400">No related anime found.</p>;
  } else {
    content = (
      <div className="grid grid-cols-3 gap-4 sm:grid-cols-5">
        {relatedAnime.map((anime) => (
          <AnimeCard key={anime.id} anime={anime} />
        ))}
      </div>
    );
  }

  return (
    <section>
      <SectionHeading title="Related Anime" />
      {content}
    </section>
  );
}
