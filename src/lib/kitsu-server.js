// Kitsu reads for server components. They share the API routes' cache, so a page and
// its API never fetch the same thing twice. Each returns null when Kitsu fails, and
// the page then falls back to loading that part in the browser.
import { fetchKitsu, slimKitsu } from "@/app/api/v1/config";
import { ANIME_LISTS, toListPage } from "@/lib/anime-lists";
import { loadAllEpisodes } from "@/lib/episodes";

async function kitsuJson(path, params) {
  try {
    const response = await fetchKitsu(path, params);
    return response.ok ? slimKitsu(await response.json()) : null;
  } catch (error) {
    console.error(`Kitsu request failed: ${path}`, error);
    return null;
  }
}

const fetchList = (name, limit) => {
  const { path, params } = ANIME_LISTS[name];
  const limitKey = name === "trending" ? "limit" : "page[limit]";
  return kitsuJson(path, { ...params, [limitKey]: String(limit) });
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

// Ids come from the URL, so only plain numbers are sent on.
const isId = (id) => /^\d+$/.test(id);

export async function getAnime(id) {
  if (!isId(id)) return null;
  return (await kitsuJson(`/anime/${id}`))?.data ?? null;
}

export async function getAnimeCategories(id) {
  if (!isId(id)) return null;
  return (await kitsuJson(`/anime/${id}/categories`))?.data ?? null;
}

export async function getAnimeEpisodes(id) {
  if (!isId(id)) return null;
  return loadAllEpisodes((limit, offset) =>
    kitsuJson(`/anime/${id}/episodes`, {
      sort: "number",
      "page[limit]": String(limit),
      "page[offset]": String(offset),
    })
  );
}
