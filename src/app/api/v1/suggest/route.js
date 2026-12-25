import { createKitsuRoute, createResponse } from "@/app/api/v1/config";
import { toCardAnime } from "@/lib/format";

export const GET = createKitsuRoute({
  endpoint: "/anime",
  buildParams: (searchParams) => {
    const text = searchParams.get("q")?.trim();
    if (!text) return createResponse([]);
    return {
      "filter[text]": text.slice(0, 80),
      "fields[anime]": "titles,canonicalTitle,posterImage,startDate,showType,averageRating",
      "page[limit]": "6",
    };
  },
  transform: (data) => data.data.map(toCardAnime),
  errorMessage: "Failed to load suggestions",
});
