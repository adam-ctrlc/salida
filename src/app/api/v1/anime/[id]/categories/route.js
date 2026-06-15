import { createKitsuRoute } from "@/app/api/v1/config";

export const GET = createKitsuRoute({
  endpoint: (id) => `/anime/${id}/categories`,
  errorMessage: "Failed to fetch categories",
});
