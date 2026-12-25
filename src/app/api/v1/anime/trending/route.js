import { createKitsuRoute } from "../../config";
import { slimList } from "@/lib/anime-lists";

export const GET = createKitsuRoute({
  transform: slimList,
  endpoint: "/trending/anime",
  buildParams: (searchParams) => ({
    limit: searchParams.get("page[limit]") || searchParams.get("limit") || "10",
  }),
  errorMessage: "Failed to fetch trending anime",
});
