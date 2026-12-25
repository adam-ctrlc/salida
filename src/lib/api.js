// Base path for our local API (v1)
const API_BASE_URL = "/api/v1";

/**
 * Fetch JSON from our local API. Also works as the SWR fetcher.
 * @param {string} path  Path relative to the API (e.g. "/anime/trending?limit=10").
 * @param {Object} [opts]
 * @param {boolean} [opts.allowError=false]  Return null instead of throwing on !ok.
 */
export async function apiFetch(path, { allowError = false } = {}) {
  const res = await fetch(`${API_BASE_URL}${path}`);
  if (!res.ok) {
    if (allowError) return null;
    const error = new Error(`Request failed: ${res.status} ${res.statusText}`);
    error.status = res.status;
    throw error;
  }
  return res.json();
}
