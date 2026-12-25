"use client";

import { useState } from "react";
import Image from "next/image";
import PersonIcon from "@material-symbols/svg-400/rounded/person-fill.svg";
import PlayIcon from "@material-symbols/svg-400/rounded/play_arrow-fill.svg";
import { cn } from "@/lib/utils";

// Flat pieces in the logo's violet, like the cut sides of a gem.
const FACETS = [
  ["#1e1145", "0,0 58,0 34,46"],
  ["#2b1a63", "58,0 100,0 100,38"],
  ["#241552", "58,0 100,38 34,46"],
  ["#170c36", "0,0 34,46 0,82"],
  ["#1b0f3f", "34,46 100,38 72,104"],
  ["#130a2c", "0,82 34,46 72,104 22,150 0,150"],
  ["#22144e", "100,38 100,150 72,104"],
  ["#1a0e3c", "72,104 100,150 22,150"],
];
// Turned a different way per item, so a row of them doesn't look copied.
const TURNS = ["", "-scale-x-100", "-scale-y-100", "-scale-100"];

/**
 * Stands in for a missing picture and fills its parent, which must be positioned.
 * @param {"anime"|"person"|"none"} [props.kind]  The shape in the middle.
 * @param {string} [props.seed]  Any text of the item, such as its name.
 */
export function ArtPlaceholder({ kind = "anime", seed = "" }) {
  const turn = [...seed].reduce((sum, letter) => sum + letter.codePointAt(0), 0) % TURNS.length;
  return (
    <span aria-hidden="true" className="absolute inset-0 block overflow-hidden bg-[#170c36]">
      <svg
        viewBox="0 0 100 150"
        preserveAspectRatio="none"
        shapeRendering="geometricPrecision"
        className={cn("absolute inset-0 size-full", TURNS[turn])}
      >
        {FACETS.map(([color, points]) => (
          <polygon key={points} points={points} fill={color} stroke={color} strokeWidth="0.4" />
        ))}
      </svg>
      {kind === "person" && (
        <PersonIcon className="absolute inset-x-0 -bottom-[16%] mx-auto h-auto w-[115%] max-w-none -translate-x-[6.5%] text-violet-400/50" />
      )}
      {kind === "anime" && (
        <PlayIcon className="absolute inset-0 m-auto h-[60%] max-h-40 w-[60%] text-violet-400/60" />
      )}
    </span>
  );
}

/** A picture that fills its parent, with a placeholder when there is none or it fails to load. */
export default function ArtImage({ src, alt = "", kind, seed, ...props }) {
  const [failedSrc, setFailedSrc] = useState(null);
  if (!src || src === failedSrc) return <ArtPlaceholder kind={kind} seed={seed} />;
  return <Image src={src} alt={alt} fill onError={() => setFailedSrc(src)} {...props} />;
}
