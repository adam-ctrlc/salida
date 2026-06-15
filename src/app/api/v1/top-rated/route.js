import { createKitsuRoute, withPagination } from "../config";

export const GET = createKitsuRoute({
  endpoint: "/anime",
  buildParams: (searchParams) => withPagination(searchParams, { sort: "-average_rating" }),
  errorMessage: "Failed to fetch top rated anime",
});
