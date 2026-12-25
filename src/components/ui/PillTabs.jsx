"use client";

import { cn } from "@/lib/utils";

/** A row of round buttons where one is chosen. Scrolls sideways when it doesn't fit. */
export default function PillTabs({ label, options, value, onChange, className }) {
  return (
    <div role="group" aria-label={label} className={cn("custom-scrollbar flex h-11 gap-2 overflow-x-auto", className)}>
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={option.value === value}
          onClick={() => onChange(option.value)}
          className={cn(
            "h-10 shrink-0 cursor-pointer rounded-full px-5 text-sm font-bold outline-none transition-colors focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-violet-300",
            option.value === value
              ? "bg-violet-600 text-white"
              : "bg-white/10 text-gray-300 hover:bg-white/20 hover:text-white"
          )}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
