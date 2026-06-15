// Base path for our local API (v1)
export const API_BASE_URL = "/api/v1";

// SWR fetcher using the native fetch API.
// Accepts a path relative to API_BASE_URL (e.g. "/anime/trending?limit=10").
export const fetcher = async (path) => {
  const res = await fetch(`${API_BASE_URL}${path}`, {
    headers: { "Content-Type": "application/json" },
  });

  if (!res.ok) {
    const error = new Error("An error occurred while fetching the data.");
    error.status = res.status;
    try {
      error.info = await res.json();
    } catch {
      // response had no JSON body
    }
    throw error;
  }

  return res.json();
};
