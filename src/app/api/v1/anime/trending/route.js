import { createKitsuRoute } from "../../config";

export const GET = createKitsuRoute({
  endpoint: "/trending/anime",
  buildParams: (searchParams) => ({
    limit: searchParams.get("page[limit]") || searchParams.get("limit") || "10",
  }),
  errorMessage: "Failed to fetch trending anime",
});
