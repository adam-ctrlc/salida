"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import queryString from "query-string";
import { Search, Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/trending", label: "Trending" },
  { href: "/popular", label: "Popular" },
  { href: "/top-rated", label: "Top Rated" },
  { href: "/upcoming", label: "Upcoming" },
];

export default function Navbar() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const pathname = usePathname();
  const router = useRouter();

  const isActive = (href) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      const url = queryString.stringifyUrl({
        url: "/search",
        query: { q: searchQuery.trim() },
      });
      router.push(url);
      setSearchQuery("");
      setIsMobileMenuOpen(false);
    }
  };

  return (
    <header className="sticky top-0 z-50 mb-8 pb-4 pt-4 md:mb-12 md:pt-6">
      <div className="container mx-auto px-4">
        <nav className="relative flex h-16 items-center gap-4 overflow-hidden rounded-2xl border border-white/15 bg-white/[0.06] px-4 shadow-2xl shadow-black/50 backdrop-blur-2xl backdrop-saturate-150 md:h-[72px] md:gap-6 md:px-6">
          {/* Frosted-glass sheen + texture */}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-white/10 via-transparent to-transparent" />
          <div className="bg-grid pointer-events-none absolute inset-0 opacity-20" />
          <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/30 to-transparent" />

          {/* Logo */}
          <Link
            href="/"
            className="relative shrink-0 bg-gradient-to-r from-purple-300 to-pink-400 bg-clip-text text-xl font-black text-transparent transition-opacity hover:opacity-80 md:text-2xl"
          >
            WatchAnime
          </Link>

          {/* Desktop nav links */}
          <div className="relative hidden items-center gap-1 lg:flex">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`rounded-lg px-3 py-2 text-sm font-bold transition-colors ${
                  isActive(link.href)
                    ? "bg-purple-500/15 text-purple-300"
                    : "text-gray-400 hover:bg-white/5 hover:text-white"
                }`}
              >
                {link.label}
              </Link>
            ))}
          </div>

          {/* Desktop search */}
          <form
            onSubmit={handleSearch}
            className="group relative ml-auto hidden w-full max-w-xs items-center md:flex"
          >
            <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500 transition-colors group-focus-within:text-purple-400" />
            <label htmlFor="search-input" className="sr-only">
              Search anime
            </label>
            <Input
              id="search-input"
              name="q"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search anime..."
              className="h-11 w-full rounded-xl border-white/5 bg-black/40 pl-11 text-white placeholder:text-gray-500 focus-visible:ring-purple-500/50"
            />
          </form>

          {/* Mobile menu toggle */}
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="relative ml-auto h-10 w-10 rounded-xl text-white hover:bg-white/10 md:hidden"
          >
            {isMobileMenuOpen ? (
              <X className="h-6 w-6" />
            ) : (
              <Menu className="h-6 w-6" />
            )}
          </Button>
        </nav>

        {/* Mobile menu */}
        {isMobileMenuOpen && (
          <div className="mt-3 rounded-2xl border border-white/10 bg-[#121212]/95 p-4 shadow-2xl backdrop-blur-2xl duration-200 animate-in fade-in zoom-in md:hidden">
            <form onSubmit={handleSearch} className="mb-4 flex flex-col gap-3">
              <div className="relative">
                <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-500" />
                <label htmlFor="search-mobile-input" className="sr-only">
                  Search anime
                </label>
                <Input
                  id="search-mobile-input"
                  name="q"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search anime..."
                  className="h-14 w-full rounded-xl border-white/10 bg-black/40 pl-12 text-lg text-white"
                />
              </div>
              <Button
                type="submit"
                className="h-13 rounded-xl bg-purple-600 py-3 text-lg font-black text-white shadow-xl shadow-purple-900/40 hover:bg-purple-700"
              >
                Search
              </Button>
            </form>
            <div className="grid grid-cols-2 gap-2">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={`rounded-xl px-4 py-3 text-center text-sm font-bold transition-colors ${
                    isActive(link.href)
                      ? "bg-purple-500/20 text-purple-200"
                      : "bg-white/5 text-gray-300 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  {link.label}
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
