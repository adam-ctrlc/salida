"use client";

import { Quote } from "lucide-react";
import SectionHeading from "@/components/ui/SectionHeading";
import { useApi } from "@/hooks/useApi";
import { getQuotes } from "@/lib/anime-service";

export default function AnimeQuotes({ animeId }) {
  const { data: quotes, loading } = useApi(() => getQuotes(animeId), [animeId], {
    enabled: !!animeId,
    initialData: [],
  });

  if (loading) {
    return (
      <div className="flex flex-col gap-6">
        <div className="h-8 w-48 bg-gray-800/50 rounded-lg animate-pulse" />
        <div className="h-24 bg-gray-800/50 rounded-2xl animate-pulse border border-white/5" />
      </div>
    );
  }

  if (quotes.length === 0) return null;

  return (
    <div className="flex flex-col gap-6">
      <SectionHeading icon={Quote} title="Memorable Quotes" className="mb-0" />

      <div className="flex flex-col gap-4">
        {quotes.map((quote) => {
          const charName = quote.character?.attributes?.name || "Unknown Character";
          const text = quote.attributes?.content;

          return (
            <div 
              key={quote.id} 
              className="bg-[#121212]/40 backdrop-blur-md border border-white/5 rounded-2xl p-6 flex flex-col gap-2 relative overflow-hidden group"
            >
              <Quote className="absolute -top-2 -right-2 w-20 h-20 text-white/5 group-hover:text-purple-500/10 transition-colors" />
              <p className="text-gray-200 text-lg md:text-xl font-medium leading-relaxed italic z-10">
                "{text}"
              </p>
              <div className="flex items-center gap-2 mt-2">
                <div className="w-6 h-0.5 bg-purple-500" />
                <span className="text-sm font-bold text-purple-400 uppercase tracking-widest">
                  {charName}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
