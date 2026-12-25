import { createKitsuRoute, withPagination } from "@/app/api/v1/config";

export const GET = createKitsuRoute({
  endpoint: (id) => `/anime/${id}/episodes`,
  buildParams: (searchParams) => withPagination(searchParams, { sort: "number" }),
  errorMessage: "Failed to fetch episodes",
});
