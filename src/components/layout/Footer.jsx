"use client";

import Link from "next/link";
import { Home, Flame, Tv, Star, CalendarClock } from "lucide-react";

const EXPLORE_LINKS = [
  { href: "/", label: "Home", icon: Home },
  { href: "/trending", label: "Trending", icon: Flame },
  { href: "/popular", label: "Popular", icon: Tv },
  { href: "/top-rated", label: "Top Rated", icon: Star },
  { href: "/upcoming", label: "Upcoming", icon: CalendarClock },
];

function FooterHeading({ children }) {
  return (
    <h3 className="mb-5 flex items-center gap-2 text-xs font-black uppercase tracking-widest text-white">
      <span className="h-3.5 w-1 rounded-full bg-gradient-to-b from-purple-400 to-purple-700" />
      {children}
    </h3>
  );
}

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="relative mt-24 overflow-hidden border-t border-white/10 text-gray-400">
      {/* Top accent line */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-purple-500/40 to-transparent" />
      {/* Texture + glow */}
      <div className="bg-grid mask-fade pointer-events-none absolute inset-0 opacity-40" />
      <div className="pointer-events-none absolute -top-24 left-1/2 h-48 w-2/3 -translate-x-1/2 rounded-full bg-purple-700/15 blur-3xl" />

      <div className="container relative mx-auto px-6 py-14 md:py-16">
        <div className="grid grid-cols-2 gap-10 md:grid-cols-12">
          {/* Brand */}
          <div className="col-span-2 flex flex-col gap-4 md:col-span-5">
            <Link
              href="/"
              className="w-fit bg-gradient-to-r from-purple-300 to-pink-400 bg-clip-text text-2xl font-black text-transparent"
            >
              WatchAnime
            </Link>
            <p className="max-w-sm text-sm leading-relaxed text-gray-500">
              Your ultimate destination for streaming anime. Discover the latest
              trending hits, timeless classics, and hidden gems all in one place.
            </p>
          </div>

          {/* Explore */}
          <div className="md:col-span-3">
            <FooterHeading>Explore</FooterHeading>
            <ul className="flex flex-col gap-3 text-sm">
              {EXPLORE_LINKS.map(({ href, label, icon: Icon }) => (
                <li key={href}>
                  <Link
                    href={href}
                    className="group flex items-center gap-2.5 text-gray-400 transition-colors hover:text-purple-400"
                  >
                    <Icon className="h-4 w-4 text-gray-600 transition-colors group-hover:text-purple-400" />
                    <span className="transition-transform group-hover:translate-x-0.5">
                      {label}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Legal */}
          <div className="col-span-2 md:col-span-4">
            <FooterHeading>Legal</FooterHeading>
            <div className="rounded-xl border border-white/5 bg-white/[0.02] p-4">
              <p className="text-xs leading-relaxed text-gray-500">
                <span className="font-bold text-gray-400">Disclaimer:</span> This
                site does not store any files on its server. All contents are
                provided by non-affiliated third parties.
              </p>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-white/5 pt-6 text-xs text-gray-500 md:flex-row">
          <p>
            &copy; {currentYear}{" "}
            <span className="font-bold text-gray-400">WatchAnime</span>. All
            rights reserved.
          </p>
          <p>Powered by Kitsu &amp; Jikan</p>
        </div>
      </div>
    </footer>
  );
}
