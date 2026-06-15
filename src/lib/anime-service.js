// All client-side data fetching lives here — components never call fetch() directly.
// Each function returns ready-to-render data (already enriched/normalized).

import { API_BASE_URL } from "@/lib/api";

const JIKAN_BASE_URL = "https://api.jikan.moe/v4";

/**
 * Fetch JSON from our local /api/v1 layer.
 * @param {string} path  Path relative to API_BASE_URL (e.g. "/anime/123/quotes").
 * @param {Object} [opts]
 * @param {boolean} [opts.allowError=false]  Return null instead of throwing on !ok.
 */
async function apiFetch(path, { allowError = false } = {}) {
  const res = await fetch(`${API_BASE_URL}${path}`, {
    headers: { "Content-Type": "application/json" },
    cache: "no-store",
  });

  if (!res.ok) {
    if (allowError) return null;
    const error = new Error(`Request failed: ${res.status} ${res.statusText}`);
    error.status = res.status;
    throw error;
  }

  return res.json();
}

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

export async function getAnimeById(id, { include } = {}) {
  const query = include ? `?include=${encodeURIComponent(include)}` : "";
  const json = await apiFetch(`/anime/${id}${query}`);
  return json.data;
}

export async function getCategories(animeId) {
  const json = await apiFetch(`/anime/${animeId}/categories`, { allowError: true });
  return json?.data || [];
}

export async function getEpisodes(animeId) {
  const json = await apiFetch(`/anime/${animeId}/episodes`);
  return json.data || [];
}

export async function getStudios(animeId) {
  const json = await apiFetch(`/anime/${animeId}/productions`, { allowError: true });
  if (!json) return [];
  const included = json.included || [];
  return (json.data || [])
    .filter((p) => p.attributes?.role === "studio")
    .map((p) => included.find((inc) => inc.id === p.relationships?.producer?.data?.id))
    .filter(Boolean);
}

export async function getQuotes(animeId) {
  try {
    const json = await apiFetch(`/anime/${animeId}/quotes`);
    return enrich(json, "character", {
      typeFilter: (inc) => inc.type === "characters" || inc.type === "character",
    });
  } catch {
    // Quotes are optional; never surface an error for them.
    return [];
  }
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

export async function getReviews(animeId, limit = 6) {
  const json = await apiFetch(`/anime/${animeId}/reviews?limit=${limit}`);
  return enrich(json, "user", { typeFilter: (inc) => inc.type === "users" });
}

export async function getRelatedAnime(animeId, categories) {
  const categoryIds = (categories || []).map((cat) => cat.id).join(",");
  if (!categoryIds) return [];
  const json = await apiFetch(
    `/anime/${animeId}/related?categories=${encodeURIComponent(categoryIds)}`
  );
  return json.data || [];
}

const SEARCH_SORT_MAP = {
  rating: "-averageRating",
  year: "-startDate",
  popularity: "-userCount",
};

export async function searchAnime(
  query,
  { limit = 20, status, ageRating, season, year, sortBy } = {}
) {
  const search = new URLSearchParams({ q: query, "page[limit]": String(limit) });
  // Filter & sort server-side via Kitsu so results aren't limited to whatever
  // happened to land in the first page of matches.
  if (status) search.set("filter[status]", status);
  if (ageRating) search.set("filter[ageRating]", ageRating);
  if (season) search.set("filter[season]", season);
  if (year) search.set("filter[seasonYear]", year);
  if (sortBy && SEARCH_SORT_MAP[sortBy]) search.set("sort", SEARCH_SORT_MAP[sortBy]);

  const json = await apiFetch(`/search?${search.toString()}`);
  return json.data || [];
}

/**
 * Fetch a paginated anime list for an arbitrary listing endpoint.
 * @returns {{ items: Array, totalPages: number }}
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
  const items = Array.isArray(json) ? json : json.data || [];
  const total = json?.meta?.count || items.length;
  const totalPages = Math.ceil(total / itemsPerPage) || 1;

  return { items, totalPages };
}

// ---------------------------------------------------------------------------
// Characters (Kitsu with Jikan fallback)
// ---------------------------------------------------------------------------

function enrichKitsuCharacters(json) {
  const included = json?.included || [];
  return (json?.data || [])
    .map((charRelation) => {
      const characterId = charRelation.relationships?.character?.data?.id;
      const characterData = included.find(
        (inc) =>
          inc.id === characterId &&
          (inc.type === "characters" || inc.type === "character")
      );

      const voiceRefs = charRelation.relationships?.voices?.data || [];
      const voiceIds = voiceRefs.map((ref) => ref.id);
      const voiceActors = included
        .filter((inc) => inc.type === "voices" && voiceIds.includes(inc.id))
        .map((v) => {
          const personId = v.relationships?.person?.data?.id;
          const person = included.find(
            (inc) => inc.id === personId && inc.type === "people"
          );
          if (!person) return null;
          return {
            ...person,
            attributes: {
              ...person.attributes,
              url: `https://kitsu.io/people/${person.id}`,
            },
          };
        })
        .filter(Boolean);

      return { ...charRelation, characterData, voiceActors, source: "kitsu" };
    })
    .filter((c) => c.characterData);
}

function mapJikanCharacters(jikanData) {
  return (jikanData?.data || []).map((jc) => ({
    id: `jikan-${jc.character.mal_id}`,
    attributes: { role: jc.role },
    characterData: {
      attributes: {
        name: jc.character.name,
        image: { original: jc.character.images?.jpg?.image_url },
      },
    },
    voiceActors: jc.voice_actors
      ?.filter((va) => va.language === "Japanese")
      ?.map((va) => ({
        attributes: {
          name: va.person.name,
          image: va.person.images?.jpg?.image_url,
          url: va.person.url,
        },
      })),
    source: "jikan",
  }));
}

/**
 * Characters enriched from Kitsu; falls back to Jikan (via the MAL id) when
 * Kitsu has no character data.
 */
export async function getAnimeCharacters(animeId) {
  const charJson = await apiFetch(`/anime/${animeId}/characters`, { allowError: true });
  const kitsuCharacters = charJson ? enrichKitsuCharacters(charJson) : [];
  if (kitsuCharacters.length > 0) return kitsuCharacters;

  const ext = await apiFetch(`/anime/${animeId}/external-ids`, { allowError: true });
  if (!ext?.malId) return [];

  try {
    const jikanRes = await fetch(`${JIKAN_BASE_URL}/anime/${ext.malId}/characters`);
    if (!jikanRes.ok) return [];
    return mapJikanCharacters(await jikanRes.json());
  } catch (err) {
    console.error("Jikan fetch error:", err);
    return [];
  }
}
