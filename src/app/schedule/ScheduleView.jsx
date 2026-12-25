"use client";

import { useEffect, useState } from "react";
import useSWR from "swr";
import AnimeCard from "@/components/features/anime/AnimeCard";
import AnimeCardSkeleton from "@/components/features/anime/AnimeCardSkeleton";
import AnimeGrid from "@/components/features/anime/AnimeGrid";
import PageHeading from "@/components/layout/PageHeading";
import ErrorDisplay from "@/components/status/ErrorDisplay";
import { apiFetch } from "@/lib/api";
import { cn } from "@/lib/utils";

const DAYS = 7;

const dayLabel = (date, index) =>
  ["Today", "Tomorrow"][index] ?? date.toLocaleDateString("en-US", { weekday: "long" });

const formatTime = (airingAt) =>
  new Date(airingAt * 1000).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });

function groupByDay(airings, now) {
  return Array.from({ length: DAYS }, (_, index) => {
    const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() + index);
    return {
      label: dayLabel(date, index),
      airings: airings.filter(
        ({ airingAt }) => new Date(airingAt * 1000).toDateString() === date.toDateString()
      ),
    };
  });
}

/** @param {Array|null} props.initialAirings  Null when the server couldn't load them. */
export default function ScheduleView({ initialAirings }) {
  const { data: airings, error, isValidating, mutate } = useSWR("/schedule", apiFetch, {
    fallbackData: initialAirings ?? undefined,
    revalidateOnMount: !initialAirings,
    revalidateOnFocus: false,
    shouldRetryOnError: false,
  });
  const [selected, setSelected] = useState(0);
  // Days and times depend on the visitor's time zone, which the server doesn't know.
  const [now, setNow] = useState(null);
  useEffect(() => setNow(new Date()), []);

  if (error && !airings && !isValidating) {
    return (
      <ErrorDisplay
        title="Could Not Load the Schedule"
        message="Please try again in a minute."
        retryAction={() => mutate()}
      />
    );
  }

  const days = now && airings && groupByDay(airings, now);
  const day = days?.[selected];

  return (
    <div className="min-h-screen px-2 pb-10 pt-4 md:px-4">
      <PageHeading
        title="Airing Schedule"
        description="New episodes this week, in your local time."
        count={day?.airings.length}
      />

      <div className="custom-scrollbar mb-5 mt-4 flex h-11 gap-2 overflow-x-auto" role="group" aria-label="Day">
        {days?.map(({ label }, index) => (
          <button
            key={label}
            type="button"
            aria-pressed={index === selected}
            onClick={() => setSelected(index)}
            className={cn(
              "h-10 shrink-0 cursor-pointer rounded-full px-5 text-sm font-bold outline-none transition-colors focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-violet-300",
              index === selected
                ? "bg-violet-600 text-white"
                : "bg-white/10 text-gray-300 hover:bg-white/20 hover:text-white"
            )}
          >
            {label}
          </button>
        ))}
      </div>

      {day?.airings.length === 0 ? (
        <p className="py-24 text-center text-lg font-bold text-gray-300">No episodes are listed for this day.</p>
      ) : (
        <AnimeGrid>
          {day
            ? day.airings.map(({ id, episode, airingAt, anime, href }) => (
                <AnimeCard
                  key={id}
                  anime={anime}
                  href={href}
                  meta={
                    <>
                      <span className="font-bold text-violet-300">{formatTime(airingAt)}</span>
                      <span>Ep {episode}</span>
                      {airingAt * 1000 < now.getTime() && <span>Aired</span>}
                    </>
                  }
                />
              ))
            : Array.from({ length: 14 }, (_, i) => <AnimeCardSkeleton key={i} />)}
        </AnimeGrid>
      )}
    </div>
  );
}
