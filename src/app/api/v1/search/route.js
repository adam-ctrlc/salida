import { createKitsuRoute } from "../config";
import { slimList } from "@/lib/anime-lists";

export const GET = createKitsuRoute({
  transform: slimList,
  endpoint: "/anime",
  buildParams: (searchParams) => {
    const params = {};
    searchParams.forEach((value, key) => {
      // Map 'q' to Kitsu's full-text filter; forward everything else as-is.
      if (key === "q") params["filter[text]"] = value;
      else params[key] = value;
    });
    return params;
  },
  errorMessage: "Failed to search anime",
});
