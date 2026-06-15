"use client";

import Image from "next/image";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Layers } from "lucide-react";
import SectionHeading from "@/components/ui/SectionHeading";
import { useApi } from "@/hooks/useApi";
import { getFranchise } from "@/lib/anime-service";

export default function Franchise({ animeId }) {
  const { data: relationships, loading } = useApi(
    () => getFranchise(animeId),
    [animeId],
    { enabled: !!animeId, initialData: [] }
  );

  if (loading) {
    return (
      <div className="flex flex-col gap-6">
        <div className="h-8 w-48 bg-gray-800/50 rounded-lg animate-pulse" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-24 bg-gray-800/50 rounded-2xl animate-pulse border border-white/5" />
          ))}
        </div>
      </div>
    );
  }

  if (relationships.length === 0) return null;

  return (
    <div className="flex flex-col gap-6">
      <SectionHeading icon={Layers} title="Franchise" className="mb-0" />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {relationships.map((rel) => {
          const dest = rel.destination;
          const attr = dest.attributes;
          const title = attr.titles?.en || attr.titles?.en_jp || attr.canonicalTitle;
          const poster = attr.posterImage?.tiny || attr.posterImage?.small;
          const role = rel.attributes?.role?.replace(/_/g, " ");

          return (
            <Link 
              key={rel.id} 
              href={`/detail/${dest.id}`}
              className="group flex items-center gap-4 bg-white/5 hover:bg-white/10 border border-white/5 hover:border-purple-500/50 rounded-2xl p-3 transition-all overflow-hidden"
            >
              <div className="relative w-14 h-20 flex-shrink-0 rounded-lg overflow-hidden shadow-lg">
                <Image 
                  src={poster} 
                  alt={title} 
                  fill 
                  className="object-cover group-hover:scale-110 transition-transform duration-500" 
                />
              </div>
              <div className="flex-1 min-w-0 flex flex-col gap-1">
                <Badge variant="outline" className="w-fit text-[10px] uppercase font-black bg-purple-600/10 text-purple-400 border-purple-500/20 px-1.5 py-0">
                  {role}
                </Badge>
                <h3 className="text-sm font-bold text-white truncate group-hover:text-purple-400 transition-colors">
                  {title}
                </h3>
                <p className="text-[10px] text-gray-500 font-medium">
                  {attr.showType?.toUpperCase()} • {attr.startDate ? new Date(attr.startDate).getFullYear() : "N/A"}
                </p>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
