// The site's four main lists. The API routes, the server-rendered pages and the
// client hook all read from here, so they always ask Kitsu for the same thing.
export const ANIME_LISTS = {
  trending: { path: "/trending/anime", params: {}, apiPath: "/anime/trending?limit=10" },
  popular: { path: "/anime", params: { sort: "-user_count" }, apiPath: "/popular?page[limit]=10" },
  topRated: {
    path: "/anime",
    params: { sort: "-average_rating" },
    apiPath: "/top-rated?page[limit]=10",
  },
  upcoming: {
    path: "/anime",
    params: { "filter[status]": "upcoming", sort: "-start_date" },
    apiPath: "/upcoming?page[limit]=10",
  },
};

/** Shape a Kitsu list response for the listing pages. */
export function toListPage(json, itemsPerPage) {
  const items = Array.isArray(json) ? json : json?.data || [];
  const total = json?.meta?.count || items.length;
  return { items, total, totalPages: Math.ceil(total / itemsPerPage) || 1 };
}
