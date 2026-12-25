"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import Search from "@material-symbols/svg-400/rounded/search.svg";
import Menu from "@material-symbols/svg-400/rounded/menu.svg";
import X from "@material-symbols/svg-400/rounded/close.svg";
import Play from "@material-symbols/svg-400/rounded/play_arrow-fill.svg";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import Breadcrumbs from "@/components/layout/Breadcrumbs";
import { NAV_LINKS, isActiveLink } from "@/components/layout/Sidebar";

export default function Navbar() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [scrolled, setScrolled] = useState(false);
  const searchRef = useRef(null);
  const pathname = usePathname();
  const router = useRouter();

  // Fully transparent at the top; blurs only once content scrolls underneath.
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // "/" focuses the search box, unless the user is already typing somewhere.
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key !== "/" || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.target.closest?.("input, textarea, select, [contenteditable]")) return;
      e.preventDefault();
      searchRef.current?.focus();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery("");
      setIsMobileMenuOpen(false);
    }
  };

  return (
    <header className="sticky top-0 z-50 mb-5 px-3 pt-3">
      <div className={`flex h-16 items-stretch rounded-2xl [text-shadow:0_1px_6px_rgb(0_0_0/0.9)] ${scrolled ? "backdrop-blur-xl" : ""}`}>
        {/* Logo block lines up with the sidebar column */}
        <Link href="/" aria-label="Salida home" className="group flex shrink-0 items-center">
          <span className="flex w-16 justify-center"><span className="flex size-11 items-center justify-center rounded-full bg-violet-600 text-white transition-colors group-hover:bg-violet-500">
            <Play className="size-8" />
          </span></span>
          <span className="flex items-center px-1 text-2xl font-black tracking-tight text-white md:pr-5">
            Sal<span className="text-violet-400">ida</span>
          </span>
        </Link>

        <Breadcrumbs className="flex-1 px-2" />

        {/* Desktop search */}
        <form
          onSubmit={handleSearch}
          className="group ml-auto mr-2.5 hidden h-11 w-64 shrink-0 items-stretch lg:w-96 xl:w-[28rem] self-center overflow-hidden rounded-full bg-white/10 transition-shadow focus-within:ring-2 focus-within:ring-violet-400 md:flex"
        >
          <label htmlFor="search-input" className="sr-only">
            Search anime
          </label>
          <Input
            ref={searchRef}
            id="search-input"
            name="q"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search anime..."
            className="h-full min-w-0 flex-1 border-0 bg-transparent px-5 text-white shadow-none [text-shadow:inherit] placeholder:text-gray-100 focus-visible:ring-0 dark:bg-transparent"
          />
          <kbd className="mr-3 flex size-6 shrink-0 items-center justify-center self-center rounded-full bg-white/10 font-sans text-xs font-bold text-violet-200 group-focus-within:invisible">
            /
          </kbd>
          <button
            type="submit"
            aria-label="Search"
            data-tooltip="Search"
            className="flex w-14 shrink-0 cursor-pointer items-center justify-center bg-violet-600 text-white outline-none transition-colors hover:bg-violet-500 focus-visible:bg-violet-500"
          >
            <Search className="size-6" />
          </button>
        </form>

        {/* Mobile menu toggle */}
        <button
          type="button"
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          aria-label={isMobileMenuOpen ? "Close menu" : "Open menu"}
          data-tooltip={isMobileMenuOpen ? "Close Menu" : "Open Menu"}
          aria-expanded={isMobileMenuOpen}
          className="ml-auto flex w-16 shrink-0 items-center justify-center text-white outline-none focus-visible:bg-violet-600 md:hidden"
        >
          {isMobileMenuOpen ? <X className="size-7" /> : <Menu className="size-7 drop-shadow-[0_1px_3px_rgb(0_0_0/0.9)]" />}
        </button>
      </div>

      {/* Mobile menu */}
      {isMobileMenuOpen && (
        <div className="absolute inset-x-3 top-full mt-2 rounded-2xl bg-[#0f0a1a] shadow-xl shadow-black/50 duration-200 animate-in fade-in md:hidden">
          <form onSubmit={handleSearch} className="m-4 mb-2 flex items-stretch overflow-hidden rounded-full bg-white/10 focus-within:ring-2 focus-within:ring-violet-400">
            <label htmlFor="search-mobile-input" className="sr-only">
              Search anime
            </label>
            <Input
              id="search-mobile-input"
              name="q"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search anime..."
              className="h-14 min-w-0 flex-1 border-0 bg-transparent px-5 text-base text-white shadow-none placeholder:text-gray-400 focus-visible:ring-0 dark:bg-transparent"
            />
            <Button
              type="submit"
              aria-label="Search"
              className="h-14 w-16 rounded-none bg-violet-600 text-white hover:bg-violet-500"
            >
              <Search className="size-6" />
            </Button>
          </form>
          <nav aria-label="Mobile" className="flex flex-col gap-1 px-4 pb-4">
            {NAV_LINKS.map(({ href, label, icon: Icon }) => {
              const active = isActiveLink(pathname, href);
              return (
                <Link
                  key={href}
                  href={href}
                  onClick={() => setIsMobileMenuOpen(false)}
                  aria-current={active ? "page" : undefined}
                  className={`flex h-12 items-center gap-4 rounded-full px-4 text-sm font-bold ${
                    active
                      ? "bg-violet-600 text-white"
                      : "text-gray-300 hover:bg-violet-500/10 hover:text-white"
                  }`}
                >
                  <Icon className="size-6" />
                  {label}
                </Link>
              );
            })}
          </nav>
        </div>
      )}
    </header>
  );
}
