import { createKitsuRoute, createResponse } from "@/app/api/v1/config";

export const GET = createKitsuRoute({
  endpoint: "/anime",
  buildParams: (searchParams, id) => {
    const categoryIds = searchParams.get("categories");
    if (!categoryIds) return createResponse([]);
    return {
      "filter[categories]": categoryIds,
      sort: "-averageRating",
      "page[limit]": "5",
      "filter[id][!]": id, // Exclude current anime
    };
  },
  errorMessage: "Failed to fetch related anime",
});
