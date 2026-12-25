import { notFound } from "next/navigation";
import AnimeGrid from "@/components/features/anime/AnimeGrid";
import CharacterCard from "@/components/features/characters/CharacterCard";
import PersonHeader from "@/components/features/characters/PersonHeader";
import SectionHeading from "@/components/ui/SectionHeading";
import { PageName } from "@/hooks/usePageName";
import { getVoiceActor } from "@/lib/anilist-server";
import { pageMetadata } from "@/lib/metadata";

// Built on the first visit, then served ready-made and refreshed every hour.
export const revalidate = 3600;
export const generateStaticParams = () => [];

export async function generateMetadata({ params }) {
  const { id } = await params;
  const person = await getVoiceActor(id);
  if (!person) return { title: "Page Not Found" };
  return pageMetadata({
    title: person.name,
    description: `Anime characters voiced by ${person.name}.`,
    path: `/voice-actors/${id}`,
  });
}

export default async function VoiceActorPage({ params }) {
  const { id } = await params;
  const person = await getVoiceActor(id);
  if (!person) notFound();
  const { name, nativeName, image, birthday, homeTown, description, roles } = person;

  return (
    <div className="min-h-screen px-2 pb-10 pt-4 md:px-4">
      <PageName name={name} />
      <PersonHeader
        name={name}
        nativeName={nativeName}
        image={image}
        facts={[
          ["Born", birthday],
          ["From", homeTown],
        ]}
        description={description}
      />
      {roles.length > 0 && (
        <section className="mt-12">
          <SectionHeading title="Best Known Roles" />
          <AnimeGrid>
            {roles.map(({ id: roleId, anime, ...character }) => (
              <CharacterCard key={roleId} {...character}>
                <p className="mt-0.5 line-clamp-2 text-xs text-gray-400">{anime}</p>
              </CharacterCard>
            ))}
          </AnimeGrid>
        </section>
      )}
    </div>
  );
}
