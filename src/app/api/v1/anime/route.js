import { createKitsuRoute } from "../config";

export const GET = createKitsuRoute({
  endpoint: "/anime",
  buildParams: (searchParams) => Object.fromEntries(searchParams.entries()),
  transform: (data) => data.data,
  errorMessage: "Failed to fetch anime",
});
