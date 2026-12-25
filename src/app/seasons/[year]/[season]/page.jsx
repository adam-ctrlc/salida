import { Suspense } from "react";
import { notFound } from "next/navigation";
import AnimeListSkeleton from "@/components/features/anime/AnimeListSkeleton";
import AnimePaginatedList from "@/components/features/anime/AnimePaginatedList";
import { getFilteredFirstPage } from "@/lib/kitsu-server";
import { pageMetadata } from "@/lib/metadata";
import { isValidSeason, seasonPath, seasonTitle } from "@/lib/seasons";
import SeasonPicker from "./SeasonPicker";

// Built on the first visit, then served ready-made and refreshed every hour.
export const revalidate = 3600;
export const generateStaticParams = () => [];

const textFor = (season) => ({
  title: `${seasonTitle(season)} Anime`,
  description: "New anime from this season, most popular first.",
});

export async function generateMetadata({ params }) {
  const season = await params;
  if (!isValidSeason(season)) return { title: "Page Not Found" };
  return pageMetadata({
    title: textFor(season).title,
    description: `Every anime that started in ${seasonTitle(season)}, most popular first.`,
    path: seasonPath(season),
  });
}

export default async function SeasonPage({ params }) {
  const { year, season } = await params;
  if (!isValidSeason({ year, season })) notFound();
  const text = textFor({ year, season });
  const fixedFilter = { season, seasonYear: year };
  const firstPage = await getFilteredFirstPage(fixedFilter, 24);
  return (
    <Suspense fallback={<AnimeListSkeleton {...text} />}>
      <AnimePaginatedList
        {...text}
        searchLabel={`Search ${seasonTitle({ year, season })}`}
        endpoint="/popular"
        fixedFilter={fixedFilter}
        filters={["genre", "type"]}
        firstPage={firstPage}
        toolbar={<SeasonPicker key="season" year={year} season={season} />}
      />
    </Suspense>
  );
}
