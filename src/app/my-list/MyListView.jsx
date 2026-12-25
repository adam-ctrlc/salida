"use client";

import { useState } from "react";
import Link from "next/link";
import BookmarkIcon from "@material-symbols/svg-400/rounded/bookmark.svg";
import EditIcon from "@material-symbols/svg-400/rounded/edit.svg";
import StarIcon from "@material-symbols/svg-400/rounded/star-fill.svg";
import AnimeCard from "@/components/features/anime/AnimeCard";
import AnimeCardSkeleton from "@/components/features/anime/AnimeCardSkeleton";
import AnimeGrid from "@/components/features/anime/AnimeGrid";
import MyListDialog from "@/components/features/anime/MyListDialog";
import PageHeading from "@/components/layout/PageHeading";
import { Button } from "@/components/ui/button";
import IconButton from "@/components/ui/IconButton";
import PillTabs from "@/components/ui/PillTabs";
import { LIST_STATUSES, useMyList } from "@/hooks/useSavedItems";

const statusLabel = (status) => LIST_STATUSES.find(({ value }) => value === status)?.label;

export default function MyListView() {
  const { items } = useMyList();
  const [filter, setFilter] = useState("all");
  const [editing, setEditing] = useState(null);

  const visible = items?.filter(({ status }) => filter === "all" || status === filter);
  const tabs = [
    { value: "all", label: "All" },
    ...LIST_STATUSES.map(({ value, label }) => {
      const count = items?.filter(({ status }) => status === value).length;
      return { value, label: count ? `${label} ${count}` : label };
    }),
  ];

  return (
    <div className="min-h-screen px-2 pb-10 pt-4 md:px-4">
      <PageHeading
        title="My List"
        description="Anime you saved. The list stays in this browser."
        count={items?.length || null}
      />

      {items?.length === 0 ? (
        <div className="flex min-h-[50vh] flex-col items-center justify-center text-center">
          <BookmarkIcon className="size-20 text-violet-500 md:size-24" />
          <h2 className="mt-4 text-3xl font-black tracking-tight text-white md:text-5xl">Nothing Saved Yet</h2>
          <p className="mt-3 max-w-md text-base text-gray-300 md:text-lg">
            Open an anime and press the bookmark to keep it here.
          </p>
          <Button
            asChild
            className="mt-6 h-12 rounded-full bg-violet-600 px-8 text-base font-bold text-white hover:bg-violet-500"
          >
            <Link href="/popular">Browse Popular Anime</Link>
          </Button>
        </div>
      ) : (
        <>
          <PillTabs label="Status" options={tabs} value={filter} onChange={setFilter} className="mb-5 mt-4" />
          {visible?.length === 0 ? (
            <p className="py-24 text-center text-lg font-bold text-gray-300">Nothing here yet.</p>
          ) : (
            <AnimeGrid>
              {visible
                ? visible.map(({ anime, status, rating }) => (
                    <AnimeCard
                      key={anime.id}
                      anime={anime}
                      meta={
                        <>
                          {rating && (
                            <span className="flex items-center gap-1 font-bold text-white">
                              <StarIcon className="size-3 text-yellow-400" />
                              {rating}
                            </span>
                          )}
                          <span className="truncate">{statusLabel(status)}</span>
                        </>
                      }
                      action={
                        <IconButton
                          icon={EditIcon}
                          label="Edit in My List"
                          onClick={() => setEditing(anime)}
                          className="size-8 shrink-0 cursor-pointer text-gray-400"
                          iconClassName="size-5"
                        />
                      }
                    />
                  ))
                : Array.from({ length: 8 }, (_, i) => <AnimeCardSkeleton key={i} />)}
            </AnimeGrid>
          )}
        </>
      )}
      {editing && <MyListDialog anime={editing} onClose={() => setEditing(null)} />}
    </div>
  );
}
