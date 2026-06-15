import { createKitsuRoute } from "@/app/api/v1/config";

export const GET = createKitsuRoute({
  endpoint: (id) => `/anime/${id}/mappings`,
  transform: (data) => {
    const mappings = data.data || [];
    const malMapping = mappings.find(
      (m) => m.attributes?.externalSite === "myanimelist/anime"
    );
    const anilistMapping = mappings.find(
      (m) => m.attributes?.externalSite === "anilist/anime"
    );
    return {
      malId: malMapping?.attributes?.externalId,
      anilistId: anilistMapping?.attributes?.externalId,
    };
  },
  errorMessage: "Failed to fetch external IDs",
});
