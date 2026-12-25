"use client";

import { Fragment } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import useSWR from "swr";
import ChevronRight from "@material-symbols/svg-400/rounded/chevron_right.svg";
import { NAV_LINKS, isActiveLink } from "@/components/layout/Sidebar";
import { Skeleton } from "@/components/ui/skeleton";
import { usePageName } from "@/hooks/usePageName";
import { apiFetch } from "@/lib/api";
import { getAnimeInfo } from "@/lib/format";
import { findGenre } from "@/lib/genres";
import { isValidSeason, seasonTitle } from "@/lib/seasons";
import { cn } from "@/lib/utils";

const HOME = NAV_LINKS[0];
const OTHER_PAGES = { search: "Search", find: "Find by Image" };

// Each crumb is { href, label }. A missing label is still loading.
function useCrumbs() {
  // usePathname also follows the watch page's episode changes.
  const pathname = usePathname();
  const pageName = usePageName();
  const [, section, id, episode] = pathname.split("/");
  const isAnimePage = Boolean(id) && (section === "detail" || section === "watch");
  const { data, error } = useSWR(isAnimePage ? `/anime/${id}` : null, apiFetch, {
    revalidateOnFocus: false,
    revalidateIfStale: false,
    shouldRetryOnError: false,
  });

  if (pathname === "/") return [HOME];
  if (isAnimePage) {
    const label = data ? getAnimeInfo(data.data).title : error && "Anime";
    const anime = { href: `/detail/${id}`, label };
    return section === "watch"
      ? [HOME, anime, { href: pathname, label: `Episode ${episode}` }]
      : [HOME, anime];
  }
  const current = NAV_LINKS.find(({ href }) => href !== "/" && isActiveLink(pathname, href));
  if (section === "characters" || section === "voice-actors") {
    return [HOME, { href: pathname, label: pageName || (section === "characters" ? "Character" : "Voice Actor") }];
  }
  if (current && id) {
    const label =
      section === "genres"
        ? findGenre(id)?.label
        : isValidSeason({ year: id, season: episode }) && seasonTitle({ year: id, season: episode });
    if (label) return [HOME, current, { href: pathname, label }];
  }
  return [HOME, current ?? { href: pathname, label: OTHER_PAGES[section] ?? "Not Found" }];
}

/** Where you are, on every page. Phones only have room for the last step. */
export default function Breadcrumbs({ className }) {
  const crumbs = useCrumbs();

  return (
    <nav aria-label="Breadcrumb" className={cn("flex min-w-0 items-center", className)}>
      <ol className="flex min-w-0 items-center gap-1.5 text-sm font-bold">
        {crumbs.map(({ href, label }, index) => {
          const isLast = index === crumbs.length - 1;
          return (
            <Fragment key={href}>
              {index > 0 && (
                <li aria-hidden="true" className="hidden shrink-0 text-gray-300 md:block">
                  <ChevronRight className="size-4 drop-shadow-[0_1px_3px_rgb(0_0_0/0.9)]" />
                </li>
              )}
              <li className={cn(isLast ? "min-w-0" : "hidden md:block", index === 1 ? "min-w-0" : isLast && "shrink-0")}>
                {!label ? (
                  <Skeleton className="h-4 w-24" />
                ) : isLast ? (
                  <span aria-current="page" title={label} className="block truncate text-white">
                    {label}
                  </span>
                ) : (
                  <Link
                    href={href}
                    title={label}
                    className="block truncate rounded-full text-gray-300 outline-none hover:text-white focus-visible:ring-2 focus-visible:ring-violet-300"
                  >
                    {label}
                  </Link>
                )}
              </li>
            </Fragment>
          );
        })}
      </ol>
    </nav>
  );
}
