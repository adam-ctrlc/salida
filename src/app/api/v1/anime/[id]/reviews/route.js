import { createKitsuRoute } from "@/app/api/v1/config";

export const GET = createKitsuRoute({
  endpoint: (id) => `/anime/${id}/reviews`,
  buildParams: (searchParams) => ({
    include: "user",
    "page[limit]": searchParams.get("limit") || "10",
    sort: "-likes_count",
  }),
  errorMessage: "Failed to fetch reviews",
});
