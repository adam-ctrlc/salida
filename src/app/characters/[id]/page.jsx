import Link from "next/link";
import { notFound } from "next/navigation";
import ArtImage from "@/components/ui/ArtImage";
import AnimeCard from "@/components/features/anime/AnimeCard";
import AnimeGrid from "@/components/features/anime/AnimeGrid";
import PersonHeader from "@/components/features/characters/PersonHeader";
import SectionHeading from "@/components/ui/SectionHeading";
import { PageName } from "@/hooks/usePageName";
import { getCharacter } from "@/lib/anilist-server";
import { pageMetadata } from "@/lib/metadata";

// Built on the first visit, then served ready-made and refreshed every hour.
export const revalidate = 3600;
export const generateStaticParams = () => [];

export async function generateMetadata({ params }) {
  const { id } = await params;
  const character = await getCharacter(id);
  if (!character) return { title: "Page Not Found" };
  return pageMetadata({
    title: character.name,
    description: character.description || `The anime ${character.name} appears in, and who voices them.`,
    path: `/characters/${id}`,
  });
}

export default async function CharacterPage({ params }) {
  const { id } = await params;
  const character = await getCharacter(id);
  if (!character) notFound();
  const { name, nativeName, image, gender, age, description, voices, appearances } = character;

  return (
    <div className="min-h-screen px-2 pb-10 pt-4 md:px-4">
      <PageName name={name} />
      <PersonHeader
        name={name}
        nativeName={nativeName}
        image={image}
        facts={[
          ["Gender", gender],
          ["Age", age],
        ]}
        description={description}
      >
        {voices.length > 0 && (
          <div>
            <h2 className="text-sm text-gray-400">Voiced by</h2>
            <ul className="mt-2 flex flex-wrap gap-x-6 gap-y-3">
              {voices.map((voice) => (
                <li key={voice.id}>
                  <Link
                    href={voice.href}
                    prefetch={false}
                    className="group flex items-center gap-3 rounded-full outline-none focus-visible:ring-2 focus-visible:ring-violet-300"
                  >
                    <span className="relative size-11 shrink-0 overflow-hidden rounded-full bg-white/10">
                      <ArtImage
                        src={voice.image}
                        kind="person"
                        seed={voice.name}
                        sizes="44px"
                        className="object-cover object-top"
                      />
                    </span>
                    <span className="font-bold text-white transition-colors group-hover:text-violet-300">
                      {voice.name}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}
      </PersonHeader>

      {appearances.length > 0 && (
        <section className="mt-12">
          <SectionHeading title="Appears In" />
          <AnimeGrid>
            {appearances.map(({ anime, role }) => (
              <AnimeCard key={anime.id} anime={anime} meta={<span className="capitalize">{role}</span>} />
            ))}
          </AnimeGrid>
        </section>
      )}
    </div>
  );
}
