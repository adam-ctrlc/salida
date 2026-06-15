import { createKitsuRoute } from "@/app/api/v1/config";

export const GET = createKitsuRoute({
  endpoint: (id) => `/anime/${id}`,
  buildParams: (searchParams) => {
    const include = searchParams.get("include");
    return include ? { include } : {};
  },
  notOk: (response) =>
    response.status === 404
      ? Response.json({ error: "Anime not found" }, { status: 404 })
      : null,
  errorMessage: "Failed to fetch anime details",
});
