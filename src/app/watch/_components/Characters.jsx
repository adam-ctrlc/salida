"use client";

import { useState } from "react";
import Link from "next/link";
import SortIcon from "@material-symbols/svg-400/rounded/swap_vert.svg";
import ArtImage from "@/components/ui/ArtImage";
import CharacterCard from "@/components/features/characters/CharacterCard";
import SectionHeading from "@/components/ui/SectionHeading";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

// Characters arrive with the main cast first. Each click moves to the next order.
const ORDERS = [
  { label: "Main First" },
  { label: "A-Z", compare: (a, b) => a.name.localeCompare(b.name) },
  { label: "Z-A", compare: (a, b) => b.name.localeCompare(a.name) },
];
const PREVIEW_COUNT = 6;
const GRID_CLASS = "grid grid-cols-3 gap-x-4 gap-y-6 sm:grid-cols-6";

function VoiceActor({ name, image, href }) {
  const className = "mt-2 flex items-center gap-1.5 text-xs text-gray-400";
  const content = (
    <>
      <span className="relative size-5 shrink-0 overflow-hidden rounded-full bg-white/10">
        <ArtImage src={image} kind="person" seed={name} sizes="20px" className="object-cover object-top" />
      </span>
      <span className="min-w-0 truncate">{name}</span>
    </>
  );

  if (!href) return <p className={className}>{content}</p>;
  return (
    <Link
      href={href}
      prefetch={false}
      aria-label={`Voiced by ${name}`}
      data-tooltip={`Voiced by ${name}`}
      className={cn(className, "hover:text-violet-300")}
    >
      {content}
    </Link>
  );
}

export default function Characters({ characters, loading }) {
  const [showMore, setShowMore] = useState(false);
  const [orderIndex, setOrderIndex] = useState(0);

  if (loading) {
    return (
      <section>
        <SectionHeading title="Characters" />
        <div className={GRID_CLASS}>
          {Array.from({ length: PREVIEW_COUNT }, (_, i) => (
            <Skeleton key={i} className="aspect-[3/4] rounded-2xl" />
          ))}
        </div>
      </section>
    );
  }

  if (characters.length === 0) {
    return (
      <section>
        <SectionHeading title="Characters" />
        <p className="text-sm text-gray-400">No characters have been added for this anime yet.</p>
      </section>
    );
  }

  const order = ORDERS[orderIndex];
  const sorted = order.compare ? [...characters].sort(order.compare) : characters;
  const displayed = showMore ? sorted : sorted.slice(0, PREVIEW_COUNT);

  return (
    <section>
      <SectionHeading
        title="Characters"
        action={
          <button
            type="button"
            onClick={() => setOrderIndex((orderIndex + 1) % ORDERS.length)}
            aria-label={`Sorted by ${order.label}`}
            data-tooltip="Change Order"
            className="flex h-9 cursor-pointer items-center gap-1.5 rounded-full px-3 text-sm font-bold text-violet-300 transition-colors hover:bg-white/10 hover:text-white"
          >
            <SortIcon className="size-4" />
            {order.label}
          </button>
        }
      />
      <ul className={GRID_CLASS}>
        {displayed.map(({ id, name, role, image, href, voice }) => (
          <li key={id} className="min-w-0">
            <CharacterCard name={name} image={image} role={role} href={href}>
              {voice && <VoiceActor {...voice} />}
            </CharacterCard>
          </li>
        ))}
      </ul>
      {sorted.length > PREVIEW_COUNT && (
        <button
          type="button"
          onClick={() => setShowMore(!showMore)}
          className="mt-5 cursor-pointer rounded-full py-2 text-sm font-bold text-violet-300 transition-colors hover:text-white"
        >
          {showMore ? "Show Less" : `Show All ${sorted.length} Characters`}
        </button>
      )}
    </section>
  );
}
