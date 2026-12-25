"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import Home from "@material-symbols/svg-400/rounded/home.svg";
import Flame from "@material-symbols/svg-400/rounded/local_fire_department.svg";
import Tv from "@material-symbols/svg-400/rounded/tv.svg";
import Star from "@material-symbols/svg-400/rounded/star.svg";
import CalendarClock from "@material-symbols/svg-400/rounded/calendar_clock.svg";

// Shared by the sidebar, the mobile menu and the footer.
export const NAV_LINKS = [
  { href: "/", label: "Home", icon: Home },
  { href: "/trending", label: "Trending", icon: Flame },
  { href: "/popular", label: "Popular", icon: Tv },
  { href: "/top-rated", label: "Top Rated", icon: Star },
  { href: "/upcoming", label: "Upcoming", icon: CalendarClock },
];

export const isActiveLink = (pathname, href) =>
  href === "/" ? pathname === "/" : pathname.startsWith(href);

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="fixed bottom-3 left-3 top-[88px] z-50 hidden w-16 overflow-y-auto md:block">
      <nav aria-label="Main" className="flex flex-col items-center gap-2 py-3">
        {NAV_LINKS.map(({ href, label, icon: Icon }) => {
          const active = isActiveLink(pathname, href);
          return (
            <Link
              key={href}
              href={href}
              data-tooltip={label}
              data-tooltip-side="right"
              aria-label={label}
              aria-current={active ? "page" : undefined}
              className={`flex size-12 items-center justify-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-violet-300 ${
                active
                  ? "bg-violet-600 text-white"
                  : "text-gray-200 hover:bg-violet-500/20 hover:text-white"
              }`}
            >
              <Icon className="size-6 drop-shadow-[0_1px_3px_rgb(0_0_0/0.9)]" />
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
