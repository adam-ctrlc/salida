import { OG_SIZE, renderPreviewImage } from "@/lib/og-image";

export const size = OG_SIZE;
export const contentType = "image/png";
export const alt = "Salida";

export default function Image() {
  return renderPreviewImage({
    title: "Find Your Next Anime",
    details: "Trending hits, timeless classics, and hidden gems",
  });
}
