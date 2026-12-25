import { getSchedule } from "@/lib/anilist-server";
import { pageMetadata } from "@/lib/metadata";
import ScheduleView from "./ScheduleView";

export const metadata = pageMetadata({
  title: "Anime Schedule",
  description: "Which anime episodes air this week, day by day.",
  path: "/schedule",
});

// Built again every hour, in step with the cached AniList answers.
export const revalidate = 3600;

export default async function SchedulePage() {
  return <ScheduleView initialAirings={await getSchedule()} />;
}
