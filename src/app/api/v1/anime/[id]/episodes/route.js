import { createKitsuRoute } from "@/app/api/v1/config";

export const GET = createKitsuRoute({
  endpoint: (id) => `/anime/${id}/episodes`,
  buildParams: () => ({ sort: "number" }),
  errorMessage: "Failed to fetch episodes",
});
