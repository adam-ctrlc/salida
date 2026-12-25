// All client-side data fetching lives here — components never call fetch() directly.
// Each function returns ready-to-render data (already enriched/normalized).

import { apiFetch } from "@/lib/api";
import { loadAllEpisodes } from "@/lib/episodes";
import { toListPage } from "@/lib/anime-lists";

/**
 * Join a JSON:API relationship onto each item using the response `included` array.
 * @param {Object} json     The JSON:API payload ({ data, included }).
 * @param {string} relName  Relationship name on each item.
 * @param {Object} [opts]
 * @param {Function} [opts.typeFilter]  Predicate to disambiguate included resources.
 * @param {string}   [opts.key=relName] Property name to attach the related resource as.
 */
function enrich(json, relName, { typeFilter, key = relName } = {}) {
  const included = json?.included || [];
  return (json?.data || []).map((item) => {
    const relId = item.relationships?.[relName]?.data?.id;
    const related = included.find(
      (inc) => inc.id === relId && (!typeFilter || typeFilter(inc))
    );
    return { ...item, [key]: related };
  });
}

// ---------------------------------------------------------------------------
// Anime
// ---------------------------------------------------------------------------

export async function getAnimeById(id) {
  return (await apiFetch(`/anime/${id}`)).data;
}

export async function getCategories(animeId) {
  const json = await apiFetch(`/anime/${animeId}/categories`, { allowError: true });
  return json?.data || [];
}

export function getEpisodes(animeId) {
  return loadAllEpisodes((limit, offset) =>
    apiFetch(`/anime/${animeId}/episodes?page[limit]=${limit}&page[offset]=${offset}`, {
      // A failed later page still leaves the first ones to show.
      allowError: offset > 0,
    })
  );
}

export async function getStudios(animeId) {
  const json = await apiFetch(`/anime/${animeId}/productions`, { allowError: true });
  if (!json) return [];
  const included = json.included || [];
  return (json.data || [])
    .filter((p) => p.attributes?.role === "studio")
    .map((p) => included.find((inc) => inc.id === p.relationships?.producer?.data?.id))
    // Kitsu lists some studios twice, such as "BONES" and "Bones".
    .filter((studio, index, all) => {
      const nameOf = (s) => s?.attributes?.name?.toLowerCase();
      return nameOf(studio) && all.findIndex((s) => nameOf(s) === nameOf(studio)) === index;
    });
}

export async function getStreamingLinks(animeId) {
  const json = await apiFetch(`/anime/${animeId}/streaming-links`);
  return enrich(json, "streamer");
}

export async function getFranchise(animeId) {
  const json = await apiFetch(`/anime/${animeId}/franchise`);
  return enrich(json, "destination", { typeFilter: (inc) => inc.type === "anime" }).filter(
    (rel) => rel.destination
  );
}

const REVIEWS_PER_PAGE = 6;

export async function getReviews(animeId, page) {
  const offset = (page - 1) * REVIEWS_PER_PAGE;
  const json = await apiFetch(`/anime/${animeId}/reviews?limit=${REVIEWS_PER_PAGE}&offset=${offset}`);
  return {
    reviews: enrich(json, "user", { typeFilter: (inc) => inc.type === "users" }),
    totalPages: Math.ceil((json.meta?.count || 0) / REVIEWS_PER_PAGE),
  };
}

/**
 * Fetch a paginated anime list for an arbitrary listing endpoint.
 * @returns {{ items: Array, total: number, totalPages: number }}
 */
export async function getAnimeList({ endpoint, apiParams = {}, page = 1, itemsPerPage = 20 }) {
  const path = endpoint.startsWith("/") ? endpoint : `/${endpoint}`;
  const search = new URLSearchParams();

  search.append("page[limit]", String(itemsPerPage));
  search.append("page[offset]", String((page - 1) * itemsPerPage));
  // Some endpoints expect a plain 'limit' instead of page[limit].
  search.append("limit", String(itemsPerPage));

  Object.entries(apiParams).forEach(([key, value]) => {
    if (value && typeof value === "object") {
      Object.entries(value).forEach(([nestedKey, nestedValue]) => {
        search.append(`filter[${nestedKey}]`, nestedValue);
      });
    } else {
      search.append(key, value);
    }
  });

  const json = await apiFetch(`${path}?${search.toString()}`);
  return toListPage(json, itemsPerPage);
}
