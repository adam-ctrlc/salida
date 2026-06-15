import { createKitsuRoute } from "@/app/api/v1/config";

export const GET = createKitsuRoute({
  endpoint: (id) => `/anime/${id}/streaming-links`,
  buildParams: () => ({ include: "streamer" }),
  errorMessage: "Failed to fetch streaming links",
});
