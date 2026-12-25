const KITSU_BASE_URL = "https://kitsu.io/api/edge";

// Anime data changes slowly: Kitsu is asked at most once an hour for the same thing.
const CACHE_SECONDS = 3600;

// Browsers reuse an answer for 5 minutes, then refresh it in the background.
const CACHE_CONTROL = `public, max-age=300, s-maxage=${CACHE_SECONDS}, stale-while-revalidate=86400`;

// Fields no page uses. "description" repeats the synopsis or is a long biography.
const UNUSED_FIELDS = new Set([
  "description",
  "contentFormatted",
  "ratingFrequencies",
  "coverImageTopOffset",
  "abbreviatedTitles",
  "otherNames",
  "updatedAt",
]);
const USER_FIELDS = new Set(["name", "avatar"]);

function slimResource({ id, type, attributes = {}, relationships = {} }) {
  const slim = { id, type, attributes: {} };
  for (const [key, value] of Object.entries(attributes || {})) {
    if (UNUSED_FIELDS.has(key) || (type === "users" && !USER_FIELDS.has(key))) continue;
    if (value?.meta?.dimensions) {
      const { meta, ...sizes } = value;
      slim.attributes[key] = sizes;
    } else {
      slim.attributes[key] = value;
    }
  }
  const linked = Object.entries(relationships || {}).filter(([, value]) => value?.data);
  if (linked.length) {
    slim.relationships = Object.fromEntries(linked.map(([key, { data }]) => [key, { data }]));
  }
  return slim;
}

/** Cut a Kitsu response down to what the pages use (its links alone are about a third of it). */
export function slimKitsu(json) {
  const slim = { data: json.data };
  if (Array.isArray(json.data)) slim.data = json.data.map(slimResource);
  else if (json.data) slim.data = slimResource(json.data);
  if (json.included?.length) slim.included = json.included.map(slimResource);
  if (json.meta) slim.meta = json.meta;
  return slim;
}

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
};

function handleRateLimit(response, limit = 10) {
  if (response.status === 429) {
    return Response.json(
      {
        error: "Rate limit exceeded",
        type: "RATE_LIMIT_EXCEEDED",
        retryAfter: 60, // Default retry after
      },
      {
        status: 429,
        headers: {
          ...corsHeaders,
          "Retry-After": "60",
          "X-RateLimit-Limit": limit.toString(),
          "X-RateLimit-Remaining": "0",
        },
      }
    );
  }
  return null;
}

export async function fetchKitsu(endpoint, params = {}, options = {}) {
  // Determine requested limit and offset
  const requestedLimit = parseInt(params["page[limit]"] || params["limit"] || 20);
  const requestedOffset = parseInt(params["page[offset]"] || params["offset"] || 0);

  // If limit is within Kitsu's max (20), do a single fetch
  if (requestedLimit <= 20) {
    const response = await _fetchKitsuSingle(endpoint, params, options);
    if (!response.ok) return response;
    
    const data = await response.json();
    if (data.data && Array.isArray(data.data)) {
      const uniqueData = Array.from(new Map(data.data.map(item => [item.id, item])).values());
      data.data = uniqueData;
    }
    
    return {
      ...response,
      ok: true,
      status: 200,
      json: async () => data,
    };
  }

  // Otherwise, perform multiple fetches to satisfy the requested limit
  const fetchPromises = [];
  let remaining = requestedLimit;
  let currentOffset = requestedOffset;

  while (remaining > 0) {
    const currentLimit = Math.min(remaining, 20);
    const chunkParams = { ...params };
    
    // Ensure we set the correct pagination keys for this chunk
    chunkParams["page[limit]"] = currentLimit;
    chunkParams["page[offset]"] = currentOffset;
    
    // Remove the simple 'limit' if it exists to avoid confusion
    if (chunkParams["limit"]) delete chunkParams["limit"];
    if (chunkParams["offset"]) delete chunkParams["offset"];

    fetchPromises.push(_fetchKitsuSingle(endpoint, chunkParams, options));

    remaining -= currentLimit;
    currentOffset += currentLimit;
  }

  try {
    const responses = await Promise.all(fetchPromises);

    // Check for any failed requests
    const failedResponse = responses.find((r) => !r.ok);
    if (failedResponse) return failedResponse;

    // Merge and deduplicate the data from all chunks
    const jsonResults = await Promise.all(responses.map((r) => r.json()));
    
    const allData = jsonResults.flatMap((j) => j.data || []);
    const uniqueData = Array.from(new Map(allData.map(item => [item.id, item])).values());

    const allIncluded = jsonResults.flatMap((j) => j.included || []);
    const uniqueIncluded = Array.from(new Map(allIncluded.map(item => [`${item.type}-${item.id}`, item])).values());

    const mergedData = {
      data: uniqueData,
      included: uniqueIncluded,
      meta: jsonResults[0]?.meta || { count: 0 },
      links: jsonResults[0]?.links || {},
    };

    // Return a synthetic response object that matches the Fetch API Response interface
    return {
      ok: true,
      status: 200,
      statusText: "OK",
      json: async () => mergedData,
      headers: responses[0].headers,
    };
  } catch (error) {
    console.error("Fetch chunking error:", error);
    throw error; // Will be caught by handleError in the route
  }
}

async function _fetchKitsuSingle(endpoint, params = {}, options = {}) {
  const url = new URL(`${KITSU_BASE_URL}${endpoint}`);

  // Construct Kitsu specific query params
  Object.entries(params).forEach(([key, value]) => {
    if (typeof value === "object" && value !== null) {
      Object.entries(value).forEach(([nestedKey, nestedValue]) => {
        url.searchParams.append(`filter[${nestedKey}]`, nestedValue);
      });
    } else if (value !== undefined && value !== null) {
      url.searchParams.append(key, value);
    }
  });

  const defaultHeaders = {
    Accept: "application/vnd.api+json",
    "Content-Type": "application/vnd.api+json",
    "User-Agent": "AnimeApp/1.0",
  };

  return fetch(url.toString(), {
    next: { revalidate: CACHE_SECONDS },
    ...options,
    headers: { ...defaultHeaders, ...(options.headers || {}) },
  });
}


export function createResponse(data, status = 200) {
  return Response.json(data, {
    status,
    headers: { ...corsHeaders, ...(status === 200 && { "Cache-Control": CACHE_CONTROL }) },
  });
}

function handleError(error, message = "Internal Server Error") {
  console.error(message, error);
  return Response.json(
    { error: message, details: error.message },
    {
      status: 500,
      headers: { ...corsHeaders },
    }
  );
}

// Filters a listing page may pass through to Kitsu.
const LIST_FILTERS = [
  "filter[text]",
  "filter[categories]",
  "filter[subtype]",
  "filter[seasonYear]",
  "filter[season]",
];

// Forward listing filters and pagination (page[limit]/page[offset]) onto a base param object.
export function withPagination(searchParams, base = {}) {
  const params = {};
  searchParams.forEach((value, key) => {
    if (LIST_FILTERS.includes(key) && value) params[key] = value;
  });
  // The route's own sort and filters win over the caller's.
  Object.assign(params, base);
  const limit = searchParams.get("page[limit]");
  const offset = searchParams.get("page[offset]");
  if (limit) params["page[limit]"] = limit;
  if (offset) params["page[offset]"] = offset;
  return params;
}

/**
 * Build a Next.js GET route handler that proxies a Kitsu endpoint.
 * Eliminates the rate-limit / response-ok / json / error boilerplate that
 * every route shared.
 *
 * @param {Object} cfg
 * @param {string|Function} cfg.endpoint   Kitsu path, or (id, searchParams) => path.
 * @param {Function} [cfg.buildParams]     (searchParams, id) => params. May return a
 *                                          Response to short-circuit (e.g. validation).
 * @param {Function} [cfg.transform]       (data) => responseBody. Defaults to identity.
 * @param {Function} [cfg.notOk]           (response) => Response|null. Handle specific
 *                                          non-ok statuses before throwing.
 * @param {string}   [cfg.errorMessage]    Message passed to handleError.
 */
export function createKitsuRoute({
  endpoint,
  buildParams,
  transform,
  notOk,
  errorMessage = "Internal Server Error",
} = {}) {
  return async function GET(request, props) {
    try {
      const routeParams = props?.params ? await props.params : {};
      const id = routeParams?.id;
      const { searchParams } = new URL(request.url);

      const path = typeof endpoint === "function" ? endpoint(id, searchParams) : endpoint;
      const apiParams = buildParams ? buildParams(searchParams, id) : {};

      // buildParams may short-circuit with a ready-made Response (validation, empties).
      if (apiParams instanceof Response) return apiParams;

      const response = await fetchKitsu(path, apiParams);

      const rateLimitResponse = handleRateLimit(response);
      if (rateLimitResponse) return rateLimitResponse;

      if (!response.ok) {
        if (notOk) {
          const handled = await notOk(response);
          if (handled) return handled;
        }
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData?.errors?.[0]?.detail || response.statusText);
      }

      const data = slimKitsu(await response.json());
      return createResponse(transform ? transform(data) : data);
    } catch (error) {
      return handleError(error, errorMessage);
    }
  };
}
