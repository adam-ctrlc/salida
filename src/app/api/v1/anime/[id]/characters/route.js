import { createKitsuRoute } from "@/app/api/v1/config";

export const GET = createKitsuRoute({
  endpoint: (id) => `/anime/${id}/characters`,
  buildParams: () => ({ include: "character,voices.person", sort: "role" }),
  errorMessage: "Failed to fetch characters",
});
