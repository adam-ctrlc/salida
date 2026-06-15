import { createKitsuRoute } from "@/app/api/v1/config";

export const GET = createKitsuRoute({
  endpoint: (id) => `/anime/${id}/media-relationships`,
  buildParams: () => ({ include: "destination" }),
  errorMessage: "Failed to fetch media relationships",
});
