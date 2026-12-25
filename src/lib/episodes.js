const PAGE_SIZE = 20;
// Keeps very long shows from sending dozens of requests to Kitsu at once.
const MAX_EPISODES = 200;

/**
 * Load a show's episodes. Kitsu returns at most 20 at a time, so longer shows need a
 * second request, which the server splits into pages.
 * @param {Function} fetchPage  (limit, offset) => the response JSON, or null on failure.
 * @returns {Promise<Array|null>}  null when even the first page failed.
 */
export async function loadAllEpisodes(fetchPage) {
  const first = await fetchPage(PAGE_SIZE, 0);
  if (!first) return null;
  const episodes = first.data || [];
  const remaining = Math.min(first.meta?.count || 0, MAX_EPISODES) - PAGE_SIZE;
  if (remaining <= 0) return episodes;
  const rest = await fetchPage(remaining, PAGE_SIZE);
  return [...episodes, ...(rest?.data || [])];
}
