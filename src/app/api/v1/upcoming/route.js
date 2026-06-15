import { createKitsuRoute, withPagination } from "../config";

export const GET = createKitsuRoute({
  endpoint: "/anime",
  buildParams: (searchParams) =>
    withPagination(searchParams, { "filter[status]": "upcoming", sort: "-start_date" }),
  errorMessage: "Failed to fetch upcoming anime",
});
