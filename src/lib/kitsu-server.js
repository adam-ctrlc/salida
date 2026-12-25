// Kitsu reads for server components. They share the API routes' cache, so a page and
// its API never fetch the same thing twice. Each returns null when Kitsu fails, and
// the page then falls back to loading that part in the browser.
import { notFound } from "next/navigation";
import { fetchKitsu, slimKitsu } from "@/app/api/v1/config";
import { ANIME_LISTS, slimList, toListPage } from "@/lib/anime-lists";
import { loadAllEpisodes } from "@/lib/episodes";
import { GENRES } from "@/lib/genres";

export async function kitsuJson(path, params, options) {
  try {
    const response = await fetchKitsu(path, params, options);
    return response.ok ? slimKitsu(await response.json()) : null;
  } catch (error) {
    console.error(`Kitsu request failed: ${path}`, error);
    return null;
  }
}

const fetchList = async (name, limit) => {
  const { path, params } = ANIME_LISTS[name];
  const limitKey = name === "trending" ? "limit" : "page[limit]";
  const json = await kitsuJson(path, { ...params, [limitKey]: String(limit) });
  return json && slimList(json);
};

/** The home page's lists, keyed the way useAnimeLists looks them up. */
export async function getHomeLists() {
  const names = Object.keys(ANIME_LISTS);
  const results = await Promise.all(names.map((name) => fetchList(name, 10)));
  return Object.fromEntries(
    names.map((name, i) => [ANIME_LISTS[name].apiPath, results[i]]).filter(([, json]) => json)
  );
}

export async function getListFirstPage(name, itemsPerPage) {
  const json = await fetchList(name, itemsPerPage);
  return json && toListPage(json, itemsPerPage);
}

/** First page of the most popular anime that match, for example { categories: "action" }. */
export async function getFilteredFirstPage(filter, itemsPerPage) {
  const json = await kitsuJson("/anime", {
    ...Object.fromEntries(Object.entries(filter).map(([key, value]) => [`filter[${key}]`, value])),
    ...ANIME_LISTS.popular.params,
    "page[limit]": String(itemsPerPage),
  });
  return json && toListPage(slimList(json), itemsPerPage);
}

/** A cover picture for each genre, by slug, without using the same anime twice. */
export async function getGenreArt() {
  const pages = await Promise.all(
    GENRES.map(({ value }) =>
      kitsuJson("/anime", {
        "filter[categories]": value,
        ...ANIME_LISTS.popular.params,
        "fields[anime]": "coverImage",
        "page[limit]": "20",
      })
    )
  );
  const used = new Set();
  const art = {};
  GENRES.forEach(({ value }, index) => {
    const anime = pages[index]?.data.find(({ id, attributes }) => attributes.coverImage && !used.has(id));
    if (!anime) return;
    used.add(anime.id);
    art[value] = anime.attributes.coverImage.tiny || anime.attributes.coverImage.original;
  });
  return art;
}

// Ids come from the URL, so only plain numbers are sent on.
export const isId = (id) => /^\d+$/.test(id);

/** The anime, or null when Kitsu fails. Shows the "Page Not Found" page when it doesn't exist. */
export async function getAnime(id) {
  if (!isId(id)) notFound();
  const response = await fetchKitsu(`/anime/${id}`).catch((error) => {
    console.error(`Kitsu request failed: /anime/${id}`, error);
    return null;
  });
  if (response?.status === 404) notFound();
  return response?.ok ? slimKitsu(await response.json()).data ?? null : null;
}

export async function getAnimeCategories(id) {
  if (!isId(id)) return null;
  return (await kitsuJson(`/anime/${id}/categories`))?.data ?? null;
}

export async function getAnimeEpisodes(id) {
  if (!isId(id)) return null;
  const episodes = await loadAllEpisodes((limit, offset) =>
    kitsuJson(`/anime/${id}/episodes`, {
      sort: "number",
      "page[limit]": String(limit),
      "page[offset]": String(offset),
    })
  );
  // Only what the watch page shows: long shows send 200 of these
  return (
    episodes &&
    episodes.map(({ id: episodeId, attributes }) => ({
      id: episodeId,
      attributes: {
        number: attributes.number,
        seasonNumber: attributes.seasonNumber,
        canonicalTitle: attributes.canonicalTitle,
        synopsis: attributes.synopsis,
        airdate: attributes.airdate,
        length: attributes.length,
        thumbnail: attributes.thumbnail?.original && { original: attributes.thumbnail.original },
      },
    }))
  );
}
