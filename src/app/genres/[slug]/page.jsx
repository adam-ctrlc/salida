import { Suspense } from "react";
import AnimeListSkeleton from "@/components/features/anime/AnimeListSkeleton";
import AnimePaginatedList from "@/components/features/anime/AnimePaginatedList";
import { getFilteredFirstPage } from "@/lib/kitsu-server";
import { GENRES, findGenre } from "@/lib/genres";
import { pageMetadata } from "@/lib/metadata";

export const revalidate = 3600;
export const dynamicParams = false;
export const generateStaticParams = () => GENRES.map(({ value }) => ({ slug: value }));

const textFor = (slug) => {
  const { label } = findGenre(slug);
  return {
    title: `${label} Anime`,
    description: `The ${label.toLowerCase()} anime that the most people have added to their lists.`,
  };
};

export async function generateMetadata({ params }) {
  const { slug } = await params;
  return pageMetadata({ ...textFor(slug), path: `/genres/${slug}` });
}

export default async function GenrePage({ params }) {
  const { slug } = await params;
  const text = textFor(slug);
  const fixedFilter = { categories: slug };
  const firstPage = await getFilteredFirstPage(fixedFilter, 24);
  return (
    <Suspense fallback={<AnimeListSkeleton {...text} />}>
      <AnimePaginatedList
        {...text}
        searchLabel={`Search ${text.title.toLowerCase()}`}
        endpoint="/popular"
        fixedFilter={fixedFilter}
        filters={["type", "year"]}
        firstPage={firstPage}
      />
    </Suspense>
  );
}
