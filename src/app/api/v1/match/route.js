import { createResponse } from "@/app/api/v1/config";
import { findKitsuAnime } from "@/lib/anilist-server";
import { toCardAnime } from "@/lib/format";

/** Turns AniList ids (?anilist=1,2,3) into the site's own anime, keyed by AniList id. */
export async function GET(request) {
  const ids = (new URL(request.url).searchParams.get("anilist") || "")
    .split(",")
    .filter((id) => /^\d+$/.test(id))
    .slice(0, 20)
    .map(Number);
  const found = await findKitsuAnime(ids);
  return createResponse(Object.fromEntries([...found].map(([id, anime]) => [id, toCardAnime(anime)])));
}
