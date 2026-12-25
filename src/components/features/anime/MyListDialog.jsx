"use client";

import CloseIcon from "@material-symbols/svg-400/rounded/close.svg";
import StarIcon from "@material-symbols/svg-400/rounded/star.svg";
import StarFilledIcon from "@material-symbols/svg-400/rounded/star-fill.svg";
import { Button } from "@/components/ui/button";
import IconButton from "@/components/ui/IconButton";
import Modal from "@/components/ui/Modal";
import PillTabs from "@/components/ui/PillTabs";
import { LIST_STATUSES, useMyList } from "@/hooks/useSavedItems";
import { getAnimeInfo } from "@/lib/format";

/** Sets the status and your own rating of a saved anime, or takes it off the list. */
export default function MyListDialog({ anime, onClose }) {
  const { get, update, remove } = useMyList();
  const item = get(anime.id);
  if (!item) return null;
  const { status, rating } = item;

  return (
    <Modal
      label="Edit in My List"
      onClose={onClose}
      className="m-auto w-[calc(100%-1.5rem)] max-w-md overflow-visible rounded-2xl bg-neutral-950 text-white backdrop:bg-black/70 backdrop:backdrop-blur-sm"
    >
      <div className="flex flex-col gap-6 p-5 md:p-6">
        <div className="flex items-start justify-between gap-4">
          <h2 className="line-clamp-2 pt-1 text-xl font-black leading-tight tracking-tight">
            {getAnimeInfo(anime).title}
          </h2>
          <IconButton icon={CloseIcon} label="Close" onClick={onClose} className="shrink-0 cursor-pointer" />
        </div>

        <PillTabs
          label="Status"
          options={LIST_STATUSES}
          value={status}
          onChange={(next) => update(anime.id, { status: next })}
          className="h-auto flex-wrap"
        />

        <div>
          <div className="flex h-6 items-center justify-between text-sm">
            <span className="font-bold">Your Rating</span>
            <span className="text-gray-400">{rating ? `${rating} out of 10` : "Not rated"}</span>
          </div>
          <div role="group" aria-label="Your rating" className="-mx-1 mt-1 flex">
            {Array.from({ length: 10 }, (_, i) => i + 1).map((value) => {
              const Icon = value <= rating ? StarFilledIcon : StarIcon;
              return (
                <button
                  key={value}
                  type="button"
                  aria-label={`${value} out of 10`}
                  aria-pressed={value === rating}
                  // Pressing the current rating again clears it
                  onClick={() => update(anime.id, { rating: value === rating ? null : value })}
                  className="flex h-10 flex-1 cursor-pointer items-center justify-center rounded-full text-yellow-400 outline-none transition-transform hover:scale-125 focus-visible:ring-2 focus-visible:ring-violet-300"
                >
                  <Icon className="size-6" />
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex gap-3">
          <Button
            onClick={onClose}
            className="h-11 flex-1 cursor-pointer rounded-full bg-violet-600 font-bold text-white hover:bg-violet-500"
          >
            Done
          </Button>
          <Button
            onClick={() => {
              onClose();
              remove(anime.id);
            }}
            className="h-11 cursor-pointer rounded-full bg-white/10 px-5 font-bold text-white hover:bg-white/20"
          >
            Remove
          </Button>
        </div>
      </div>
    </Modal>
  );
}
