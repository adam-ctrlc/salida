"use client";

import ExternalLink from "@material-symbols/svg-400/rounded/open_in_new.svg";
import SectionHeading from "@/components/ui/SectionHeading";
import { useApi } from "@/hooks/useApi";
import { getStreamingLinks } from "@/lib/anime-service";

export default function StreamingLinks({ animeId }) {
  const { data: links, loading } = useApi(
    () => getStreamingLinks(animeId),
    [animeId],
    { enabled: !!animeId, initialData: [] }
  );

  const available = links.filter((link) => link.attributes?.url);
  if (loading || available.length === 0) return null;

  return (
    <section>
      <SectionHeading title="Watch Officially" className="mb-4" />
      <ul className="flex flex-col gap-1">
        {available.map((link) => (
          <li key={link.id}>
            <a
              href={link.attributes.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex w-fit items-center gap-2 py-1 text-sm font-bold text-gray-100 transition-colors hover:text-violet-300"
            >
              {link.streamer?.attributes?.siteName || "Official Stream"}
              <ExternalLink className="size-3.5 text-gray-500" />
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
