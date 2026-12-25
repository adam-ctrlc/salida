"use client";

import { useState } from "react";
import Image from "next/image";
import ArrowUpAZ from "@material-symbols/svg-400/rounded/arrow_upward.svg";
import ArrowDownZA from "@material-symbols/svg-400/rounded/arrow_downward.svg";
import UserX from "@material-symbols/svg-400/rounded/person_off.svg";
import { cn } from "@/lib/utils";
import SectionHeading from "@/components/ui/SectionHeading";


export default function Characters({ characters }) {
  const [showMore, setShowMore] = useState(false);
  const [sortOrder, setSortOrder] = useState("asc");

  if (!characters || characters.length === 0) {
    return (
      <section>
        <SectionHeading title="Characters" />
        <p className="text-sm text-gray-400">No characters have been added for this anime yet.</p>
      </section>
    );
  }

  const ascending = sortOrder === "asc";
  const nameOf = (character) => character.characterData?.attributes?.name || "Unknown Character";
  const sortedCharacters = [...characters].sort((a, b) =>
    ascending ? nameOf(a).localeCompare(nameOf(b)) : nameOf(b).localeCompare(nameOf(a))
  );
  const displayedCharacters = showMore ? sortedCharacters : sortedCharacters.slice(0, 6);
  const SortIcon = ascending ? ArrowUpAZ : ArrowDownZA;

  return (
    <section>
      <SectionHeading
        title="Characters"
        action={
          <button
            type="button"
            onClick={() => setSortOrder(ascending ? "desc" : "asc")}
            className="flex h-9 cursor-pointer items-center gap-1.5 rounded-full px-3 text-sm font-bold text-violet-300 transition-colors hover:bg-white/10 hover:text-white"
            data-tooltip={ascending ? "Sort Z-A" : "Sort A-Z"}
          >
            <SortIcon className="size-4" />
            {ascending ? "A-Z" : "Z-A"}
          </button>
        }
      />
      <ul className="grid grid-cols-3 gap-x-4 gap-y-6 sm:grid-cols-6">
        {displayedCharacters.map((character) => {
          const role = character.attributes?.role || "Unknown";
          const name = nameOf(character);
          // Kitsu's resized versions have broken colours; only the original is right.
          const image = character.characterData?.attributes?.image?.original;
          const voice = character.voiceActors?.[0]?.attributes;

          return (
            <li key={character.id} className="min-w-0">
              <div className="relative aspect-[3/4] overflow-hidden rounded-2xl bg-white/10">
                {image ? (
                  <Image
                    src={image}
                    alt={name}
                    fill
                    className="object-cover object-top"
                    sizes="(max-width: 640px) 33vw, 180px"
                  />
                ) : (
                  <UserX className="absolute inset-0 m-auto size-8 text-gray-600" />
                )}
              </div>
              <p className="mt-2.5 truncate text-sm font-bold text-white" title={name}>
                {name}
              </p>
              <p
                className={cn(
                  "text-xs font-medium capitalize",
                  role.toLowerCase() === "main" ? "text-violet-400" : "text-gray-500"
                )}
              >
                {role}
              </p>
              {voice?.name &&
                (voice.url ? (
                  <a
                    href={voice.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-1 block truncate text-xs text-gray-400 hover:text-violet-300"
                  >
                    Voice: {voice.name}
                  </a>
                ) : (
                  <p className="mt-1 truncate text-xs text-gray-400">Voice: {voice.name}</p>
                ))}
            </li>
          );
        })}
      </ul>
      {sortedCharacters.length > 6 && (
        <button
          type="button"
          onClick={() => setShowMore(!showMore)}
          className="mt-5 cursor-pointer rounded-full py-2 text-sm font-bold text-violet-300 transition-colors hover:text-white"
        >
          {showMore ? "Show Less" : `Show All ${sortedCharacters.length} Characters`}
        </button>
      )}
    </section>
  );
}
