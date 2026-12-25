"use client";

import Link from "next/link";
import { NAV_LINKS } from "@/components/layout/Sidebar";

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="mt-24 text-gray-400">
      <div className="container mx-auto px-6 pb-8 md:px-8">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <p className="max-w-md text-xl font-bold leading-snug tracking-tight text-white md:text-2xl">
            Trending hits, timeless classics, and hidden gems, all in one place.
          </p>
          <nav aria-label="Footer">
            <ul className="flex flex-wrap gap-x-8 gap-y-1">
              {NAV_LINKS.map(({ href, label }) => (
                <li key={href}>
                  <Link
                    href={href}
                    className="block py-2 text-base font-medium text-gray-400 transition-colors hover:text-violet-400 focus-visible:text-violet-400"
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>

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

        <div className="mt-8 flex flex-col gap-3 text-xs leading-relaxed md:flex-row md:items-start md:justify-between md:gap-10">
          <p className="shrink-0">&copy; {currentYear} Salida. All rights reserved.</p>
          <p className="max-w-xl md:text-center">
            This site does not store any files on its server. All contents are
            provided by non-affiliated third parties.
          </p>
          <p className="shrink-0">Powered by Kitsu &amp; Jikan</p>
        </div>
      </div>
    </footer>
  );
}
