"use client";

import CloseIcon from "@material-symbols/svg-400/rounded/close.svg";
import IconButton from "@/components/ui/IconButton";
import Modal from "@/components/ui/Modal";

/** Plays a YouTube trailer over the page. Render it only while it should be open. */
export default function TrailerDialog({ trailerId, title, onClose }) {
  return (
    <Modal
      label={`${title} Trailer`}
      onClose={onClose}
      className="fixed inset-0 m-0 h-dvh max-h-none w-screen max-w-none flex-col items-center justify-center bg-black/85 p-4 text-white backdrop:bg-transparent open:flex"
    >
      <div className="w-full max-w-[min(72rem,calc((100dvh-8rem)*16/9))]">
        <div className="mb-3 flex items-center justify-between gap-4">
          <h2 className="truncate text-lg font-black tracking-tight md:text-2xl">{title} Trailer</h2>
          <IconButton icon={CloseIcon} label="Close" onClick={onClose} className="cursor-pointer" />
        </div>
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${trailerId}?autoplay=1&rel=0`}
          title={`${title} Trailer`}
          allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
          className="aspect-video w-full rounded-2xl bg-black"
        />
      </div>
    </Modal>
  );
}
