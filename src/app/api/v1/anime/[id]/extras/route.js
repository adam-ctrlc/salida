import { createResponse } from "@/app/api/v1/config";
import { getAnimeExtras } from "@/lib/anilist-server";
import { isId } from "@/lib/kitsu-server";

export async function GET(request, { params }) {
  const { id } = await params;
  if (!isId(id)) return createResponse({ error: "Not found" }, 404);
  const { complete, extras } = await getAnimeExtras(id);
  const response = createResponse(extras);
  if (!complete) response.headers.set("Cache-Control", "no-store");
  return response;
}
