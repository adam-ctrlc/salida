"use client";

import { useState } from "react";
import BookmarkIcon from "@material-symbols/svg-400/rounded/bookmark.svg";
import BookmarkFilledIcon from "@material-symbols/svg-400/rounded/bookmark-fill.svg";
import IconButton from "@/components/ui/IconButton";
import MyListDialog from "@/components/features/anime/MyListDialog";
import { useMyList } from "@/hooks/useSavedItems";
import { cn } from "@/lib/utils";

/** Saves an anime to My List. Once saved, it opens the status and rating instead. */
export default function MyListButton({ anime, className }) {
  const { get, add } = useMyList();
  const [isEditing, setIsEditing] = useState(false);
  const saved = Boolean(get(anime.id));

  return (
    <>
      <IconButton
        icon={saved ? BookmarkFilledIcon : BookmarkIcon}
        label={saved ? "Edit in My List" : "Add to My List"}
        onClick={() => (saved ? setIsEditing(true) : add(anime))}
        className={cn(
          "size-12 cursor-pointer bg-white/10 backdrop-blur-xl hover:bg-white/20 md:size-14 dark:hover:bg-white/20",
          saved && "text-violet-300 hover:text-violet-200",
          className
        )}
      />
      {isEditing && <MyListDialog anime={anime} onClose={() => setIsEditing(false)} />}
    </>
  );
}
