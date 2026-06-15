import { createKitsuRoute, createResponse } from "@/app/api/v1/config";

export const GET = createKitsuRoute({
  endpoint: (id) => `/anime/${id}/quotes`,
  buildParams: () => ({ include: "character" }),
  // Kitsu returns 404/403 for anime without quotes; treat as empty rather than error.
  notOk: (response) =>
    response.status === 404 || response.status === 403
      ? createResponse({ data: [] })
      : null,
  errorMessage: "Failed to fetch quotes",
});
