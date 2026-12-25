"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Menu from "@material-symbols/svg-400/rounded/menu.svg";
import X from "@material-symbols/svg-400/rounded/close.svg";
import Breadcrumbs from "@/components/layout/Breadcrumbs";
import SearchBox from "@/components/layout/SearchBox";
import { NAV_LINKS, SurpriseButton, isActiveLink } from "@/components/layout/Sidebar";

export default function Navbar() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();
  const closeMenu = () => setIsMobileMenuOpen(false);

  // Fully transparent at the top; blurs only once content scrolls underneath.
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className="sticky top-0 z-50 mb-5 px-3 pt-3">
      <div className={`flex h-16 items-stretch rounded-2xl [text-shadow:0_1px_6px_rgb(0_0_0/0.9)] ${scrolled ? "backdrop-blur-xl" : ""}`}>
        {/* Logo block lines up with the sidebar column */}
        <Link href="/" aria-label="Salida home" className="group flex shrink-0 items-center">
          <span className="flex w-16 justify-center">
            <Image
              src="/icon.svg"
              alt=""
              width={44}
              height={44}
              priority
              className="size-11 transition group-hover:brightness-110"
            />
          </span>
          <span className="flex items-center px-1 text-2xl font-black tracking-tight text-white md:pr-5">
            Sal<span className="text-violet-400">ida</span>
          </span>
        </Link>

        <Breadcrumbs className="flex-1 px-2" />

        <SearchBox
          id="search"
          shortcut
          className="ml-auto mr-2.5 hidden w-64 shrink-0 self-center md:block lg:w-96 xl:w-[28rem]"
        />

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
        <div className="absolute inset-x-3 top-full mt-2 max-h-[calc(100dvh-6rem)] overflow-y-auto rounded-2xl bg-[#0f0a1a] shadow-xl shadow-black/50 duration-200 animate-in fade-in md:hidden">
          <SearchBox id="search-mobile" inline onNavigate={closeMenu} className="p-4 pb-2" />
          <nav aria-label="Mobile" className="grid grid-cols-2 gap-1 px-4 pb-4">
            {NAV_LINKS.map(({ href, label, icon: Icon }) => {
              const active = isActiveLink(pathname, href);
              return (
                <Link
                  key={href}
                  href={href}
                  onClick={closeMenu}
                  aria-current={active ? "page" : undefined}
                  className={`flex h-12 items-center gap-3 rounded-full px-4 text-sm font-bold ${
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
            <SurpriseButton
              onClick={closeMenu}
              className="flex h-12 items-center gap-3 rounded-full px-4 text-sm font-bold text-gray-300 hover:bg-violet-500/10 hover:text-white"
            />
          </nav>
        </div>
      )}
    </header>
  );
}
