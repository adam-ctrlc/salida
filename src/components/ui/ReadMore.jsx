"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";

const LONG_TEXT = 420;

/** Text that starts out cut to a few lines when it is long. */
export default function ReadMore({ text }) {
  const [isOpen, setIsOpen] = useState(false);
  const isLong = text.length > LONG_TEXT;
  return (
    <div className="max-w-3xl">
      <p
        className={cn(
          "whitespace-pre-line break-words text-base leading-relaxed text-gray-300",
          isLong && !isOpen && "line-clamp-5"
        )}
      >
        {isLong && !isOpen ? text.replace(/\n+/g, "\n") : text}
      </p>
      {isLong && (
        <button
          type="button"
          aria-expanded={isOpen}
          onClick={() => setIsOpen(!isOpen)}
          className="mt-1 cursor-pointer rounded-full py-2 text-sm font-bold text-violet-300 transition-colors hover:text-white"
        >
          {isOpen ? "Show Less" : "Read More"}
        </button>
      )}
    </div>
  );
}
