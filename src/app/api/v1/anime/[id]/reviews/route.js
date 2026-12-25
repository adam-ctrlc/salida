import { createKitsuRoute } from "@/app/api/v1/config";

export const GET = createKitsuRoute({
  endpoint: (id) => `/anime/${id}/reviews`,
  buildParams: (searchParams) => ({
    include: "user",
    "page[limit]": searchParams.get("limit") || "10",
    "page[offset]": searchParams.get("offset") || "0",
    // The date settles ties; without it Kitsu may repeat a review on the next page.
    sort: "-likes_count,-created_at",
  }),
  errorMessage: "Failed to fetch reviews",
});
