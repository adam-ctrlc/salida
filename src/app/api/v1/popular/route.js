import { createKitsuRoute, withPagination } from "../config";

export const GET = createKitsuRoute({
  endpoint: "/anime",
  buildParams: (searchParams) => withPagination(searchParams, { sort: "-user_count" }),
  errorMessage: "Failed to fetch popular anime",
});
