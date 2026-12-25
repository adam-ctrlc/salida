import { getAnime } from "@/lib/kitsu-server";
import { getAnimeInfo } from "@/lib/format";
import { OG_SIZE, renderPreviewImage } from "@/lib/og-image";

export const size = OG_SIZE;
export const contentType = "image/png";
export const alt = "Anime poster and title";

export default async function Image({ params }) {
  const { id } = await params;
  const anime = await getAnime(id);
  const { title, year, showType, rating } = getAnimeInfo(anime);
  return renderPreviewImage({
    title: anime ? title : "Salida",
    details: [rating && `${rating} out of 10`, showType, year].filter(Boolean).join("  ·  "),
    picture: anime?.attributes.posterImage?.large,
  });
}
