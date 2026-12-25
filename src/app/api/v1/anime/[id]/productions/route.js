import { createKitsuRoute } from "@/app/api/v1/config";

export const GET = createKitsuRoute({
  endpoint: (id) => `/anime/${id}/anime-productions`,
  buildParams: () => ({ include: "producer" }),
  errorMessage: "Failed to fetch productions",
});
