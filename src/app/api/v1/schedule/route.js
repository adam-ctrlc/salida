import { createResponse } from "@/app/api/v1/config";
import { getSchedule } from "@/lib/anilist-server";

export async function GET() {
  const airings = await getSchedule();
  return airings ? createResponse(airings) : createResponse({ error: "Schedule unavailable" }, 503);
}
