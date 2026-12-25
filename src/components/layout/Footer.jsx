"use client";

import Link from "next/link";
import InstallButton from "@/components/layout/InstallButton";
import { NAV_LINKS } from "@/components/layout/Sidebar";

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="mt-24 text-gray-400">
      <div className="container mx-auto px-6 pb-8 md:px-8">
        <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-5">
          <p className="max-w-md text-xl font-bold leading-snug tracking-tight text-white md:text-2xl">
            Trending hits, timeless classics, and hidden gems, all in one place.
          </p>
          <InstallButton className="h-11 cursor-pointer rounded-full bg-white/10 px-6 text-sm font-bold text-white outline-none transition-colors hover:bg-white/20 focus-visible:ring-2 focus-visible:ring-violet-300" />
        </div>
        <nav aria-label="Footer" className="mt-8">
          {/* One row from md up; an even 3 by 3 on phones */}
          <ul className="grid grid-cols-3 gap-x-4 gap-y-1 md:flex md:justify-between md:gap-x-2">
            {NAV_LINKS.map(({ href, label }) => (
              <li key={href}>
                <Link
                  href={href}
                  className="block whitespace-nowrap py-2 text-sm font-medium text-gray-400 transition-colors hover:text-violet-400 focus-visible:text-violet-400 lg:text-base"
                >
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {/* Full-width wordmark: the SVG scales the name to the container */}
        <Link href="/" aria-label="Salida home" className="group mt-10 block md:mt-14">
          <svg viewBox="8 -12 976 274" aria-hidden="true" className="w-full">
            <text
              x="0"
              y="256"
              fontSize="340"
              textLength="1000"
              lengthAdjust="spacingAndGlyphs"
              className="fill-violet-600 font-black transition-colors group-hover:fill-violet-500"
            >
              Salida
            </text>
          </svg>
        </Link>

        <div className="mt-8 flex flex-col gap-3 text-xs leading-relaxed lg:flex-row lg:items-start lg:justify-between lg:gap-10">
          <p className="shrink-0">&copy; {currentYear} Salida. All rights reserved.</p>
          <p className="max-w-xl lg:text-center">
            This site does not store any files on its server. All contents are
            provided by non-affiliated third parties.
          </p>
          <p className="shrink-0">Powered by Kitsu, AniList &amp; trace.moe</p>
        </div>
      </div>
    </footer>
  );
}
