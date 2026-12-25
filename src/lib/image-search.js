import { apiFetch } from "@/lib/api";
import { getAnimeInfo } from "@/lib/format";

const MAX_SIDE = 640;
// trace.moe calls anything below this likely wrong.
export const GOOD_MATCH = 0.87;

/** A small JPEG copy: quicker to send, and without the photo's hidden details. */
async function shrink(file) {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  canvas.getContext("2d").drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("Empty picture"))), "image/jpeg", 0.9);
  });
}

/**
 * Finds which anime a screenshot is from. The browser asks trace.moe itself, so each
 * visitor uses their own free allowance. Throws an Error with a message for the visitor.
 */
export async function findAnimeByImage(file) {
  const body = await shrink(file).catch(() => {
    throw new Error("This file could not be read. Please try a JPG or PNG picture.");
  });

  const response = await fetch("https://api.trace.moe/search?anilistInfo&cutBorders", {
    method: "POST",
    headers: { "Content-Type": "image/jpeg" },
    body,
  }).catch(() => null);
  if (response?.status === 402 || response?.status === 429) {
    throw new Error("You have reached the free search limit. Please try again later.");
  }
  const json = response?.ok ? await response.json().catch(() => null) : null;
  if (!json?.result) throw new Error("The search is not available right now. Please try again in a minute.");

  // The best scene of each anime, best first.
  const seen = new Set();
  const scenes = json.result
    .filter(({ anilist }) => anilist?.id && !anilist.isAdult && !seen.has(anilist.id) && seen.add(anilist.id))
    .slice(0, 5);
  if (!scenes.length) return [];

  const matches = await apiFetch(`/match?anilist=${scenes.map(({ anilist }) => anilist.id).join(",")}`, {
    allowError: true,
  });
  return scenes.map(({ anilist, episode, from, similarity, image, video }) => {
    const anime = matches?.[anilist.id];
    const title = anime ? getAnimeInfo(anime).title : anilist.title.english || anilist.title.romaji;
    const number = Number.isInteger(episode) ? episode : null;
    return {
      id: anilist.id,
      title,
      episode: number,
      time: from,
      similarity,
      image,
      video,
      href: anime ? `/detail/${anime.id}` : `/search?q=${encodeURIComponent(title)}`,
      watchHref: anime && number ? `/watch/${anime.id}/${number}` : null,
    };
  });
}
