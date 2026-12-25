import Image from "next/image";
import HoverLink from "@/components/ui/HoverLink";
import PageHeading from "@/components/layout/PageHeading";
import { getGenreArt } from "@/lib/kitsu-server";
import { GENRES } from "@/lib/genres";
import { pageMetadata } from "@/lib/metadata";

export const revalidate = 86400;

export const metadata = pageMetadata({
  title: "Anime Genres",
  description: "Browse anime by genre, from action and romance to horror and sports.",
  path: "/genres",
});

export default async function GenresPage() {
  const art = await getGenreArt();
  return (
    <div className="min-h-screen px-2 pb-10 pt-4 md:px-4">
      <PageHeading title="Genres" description="Pick a mood and start browsing." />
      <ul className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 md:gap-4 xl:grid-cols-5">
        {GENRES.map(({ value, label }, index) => (
          <li key={value}>
            <HoverLink
              href={`/genres/${value}`}
              className="group relative block aspect-[16/10] overflow-hidden rounded-2xl bg-white/10 outline-none focus-visible:ring-2 focus-visible:ring-violet-300"
            >
              {art[value] && (
                <Image
                  src={art[value]}
                  alt=""
                  fill
                  priority={index < 6}
                  sizes="(max-width: 640px) 50vw, (max-width: 1280px) 33vw, 20vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
              )}
              <span className="absolute inset-0 bg-gradient-to-t from-black/90 to-black/20" />
              <span className="absolute inset-x-4 bottom-3 text-lg font-black leading-tight tracking-tight text-white transition-colors group-hover:text-violet-300 md:text-xl">
                {label}
              </span>
            </HoverLink>
          </li>
        ))}
      </ul>
    </div>
  );
}
