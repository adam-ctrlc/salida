"use client";

import AnimeCard from "@/components/features/anime/AnimeCard";
import AnimeGrid from "@/components/features/anime/AnimeGrid";
import AnimeCardSkeleton from "@/components/features/anime/AnimeCardSkeleton";
import SectionHeading from "@/components/ui/SectionHeading";
import { Sparkles } from "lucide-react";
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
      <AnimeGrid>
        {[...Array(8)].map((_, i) => (
          <AnimeCardSkeleton key={i} />
        ))}
      </AnimeGrid>
    );
  } else if (error) {
    content = (
      <p className="text-center text-gray-400">Could not load related anime.</p>
    );
  } else if (relatedAnime.length === 0) {
    content = <p className="text-center text-gray-400">No related anime found.</p>;
  } else {
    content = (
      <AnimeGrid>
        {relatedAnime.map((anime) => (
          <AnimeCard key={anime.id} anime={anime} />
        ))}
      </AnimeGrid>
    );
  }

  return (
    <div className="mt-8 md:mt-12">
      <SectionHeading icon={Sparkles} title="Related Anime" />
      {content}
    </div>
  );
}
